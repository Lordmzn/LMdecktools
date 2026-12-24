//! The desktop's end of the direct connection to a phone (#11).
//!
//! A web page cannot listen for connections and this program can. So everything a
//! phone needs is fixed and fits in a QR code: the addresses, the port, the
//! certificate's fingerprint and an ICE password. The phone writes this side's
//! WebRTC answer itself, and nothing goes through any other computer.
//!
//! This module admits phones and carries bytes. What the bytes mean is decided in
//! `src/lib/sync/`, which both ends share.

use std::{
    collections::{HashMap, VecDeque},
    io,
    net::{IpAddr, Ipv4Addr, SocketAddr, UdpSocket},
    path::Path,
    sync::{
        mpsc::{self, Receiver, Sender},
        Arc, Mutex, MutexGuard,
    },
    thread,
    time::{Duration, Instant},
};

use base64::{prelude::BASE64_URL_SAFE_NO_PAD, Engine};
use mdns_sd::{ServiceDaemon, ServiceInfo};
use serde::{Deserialize, Serialize};
use serde_json::json;
use str0m::{
    channel::ChannelId,
    config::{CryptoProvider, DtlsCert, Fingerprint},
    ice::{IceCreds, StunMessage},
    net::{Protocol, Receive},
    Candidate, Event, IceConnectionState, Input, Output, Rtc,
};

use crate::identity::{random_token, Identity, Refusal};

/// Fixed, so a phone finds this computer again without another scan.
const PORT: u16 = 47900;
const MAX_PEERS: usize = 32;
/// How many ended connections to remember.
const MAX_ENDED: usize = 256;
/// How long a caller has to open the channel. One that never does belongs to an
/// earlier run of this app: its phone has not noticed that the other end is gone,
/// and will not as long as somebody answers its checks.
const OPEN: Duration = Duration::from_secs(6);
/// How long a caller has to say who it is.
const PROVE: Duration = Duration::from_secs(20);
/// Leaves time for the last message to arrive before the connection closes.
const LINGER: Duration = Duration::from_secs(1);
const IDLE: Duration = Duration::from_secs(5);
/// More would make the QR code hard to read.
const MAX_ADDRESSES: usize = 4;

pub type PeerId = u32;

/// What the window is told.
#[derive(Clone, Debug, PartialEq, Serialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum Notice {
    Open {
        id: PeerId,
        key: String,
        label: String,
        /// This connection used up the QR code.
        first: bool,
    },
    Data {
        id: PeerId,
        #[serde(serialize_with = "crate::commands::as_base64")]
        bytes: Vec<u8>,
    },
    Closed {
        id: PeerId,
    },
}

enum Order {
    Send(PeerId, Vec<u8>),
    Close(PeerId),
    Forget(String),
    Stop,
}

/// The connection everything goes through. Dropping it ends every connection.
pub struct Pairing {
    identity: Arc<Mutex<Identity>>,
    orders: Sender<Order>,
    port: u16,
    thread: Option<thread::JoinHandle<()>>,
    /// Answers for the `.local` name while it lives.
    names: Option<ServiceDaemon>,
}

/// What the QR code carries, next to the address of the web app.
#[derive(Serialize)]
struct Invite<'a> {
    v: u8,
    h: &'a str,
    a: Vec<Ipv4Addr>,
    p: u16,
    f: &'a str,
    k: &'a str,
    t: &'a str,
}

impl Pairing {
    pub fn start(
        path: &Path,
        name: String,
        notify: impl Fn(Notice) + Send + 'static,
    ) -> io::Result<Self> {
        let mut identity = Identity::load(path)?;
        let socket = match identity.port() {
            // Paired phones know this port, so no other will do.
            Some(port) => listen(port)?,
            None => listen(PORT).or_else(|_| listen(0))?,
        };
        let port = socket.local_addr()?.port();
        identity.set_port(port)?;
        let names = publish(identity.host(), port);
        let identity = Arc::new(Mutex::new(identity));
        let (orders, inbox) = mpsc::channel();
        let server = Server {
            socket,
            port,
            name,
            identity: identity.clone(),
            peers: HashMap::new(),
            next_id: 1,
            ended: VecDeque::new(),
            notify: Box::new(notify),
            crypto: Arc::new(str0m::crypto::from_feature_flags()),
        };
        let thread = thread::Builder::new()
            .name("pairing".into())
            .spawn(move || server.run(inbox))?;
        Ok(Self {
            identity,
            orders,
            port,
            thread: Some(thread),
            names,
        })
    }

    /// The text for the QR code. It changes as soon as a phone has used it.
    pub fn invite(&self) -> String {
        let identity = lock(&self.identity);
        let invite = Invite {
            v: 1,
            h: identity.host(),
            a: addresses(),
            p: self.port,
            f: &identity.fingerprint,
            k: identity.password(),
            t: identity.token(),
        };
        BASE64_URL_SAFE_NO_PAD.encode(serde_json::to_vec(&invite).expect("plain values"))
    }

    pub fn send(&self, id: PeerId, bytes: Vec<u8>) {
        self.order(Order::Send(id, bytes));
    }

    pub fn close(&self, id: PeerId) {
        self.order(Order::Close(id));
    }

    /// Ends the pairing. The phone needs a new QR code to come back.
    pub fn forget(&self, key: String) -> io::Result<()> {
        lock(&self.identity).forget(&key)?;
        self.order(Order::Forget(key));
        Ok(())
    }

    fn order(&self, order: Order) {
        let _ = self.orders.send(order);
        // The other thread waits on the socket, so something has to arrive there.
        if let Ok(socket) = UdpSocket::bind((Ipv4Addr::LOCALHOST, 0)) {
            let _ = socket.send_to(&[], (Ipv4Addr::LOCALHOST, self.port));
        }
    }
}

impl Drop for Pairing {
    fn drop(&mut self) {
        self.order(Order::Stop);
        // The port has to be free again for whoever starts next.
        if let Some(thread) = self.thread.take() {
            let _ = thread.join();
        }
        if let Some(names) = &self.names {
            let _ = names.shutdown();
        }
    }
}

fn lock(identity: &Mutex<Identity>) -> MutexGuard<'_, Identity> {
    identity
        .lock()
        .unwrap_or_else(|poisoned| poisoned.into_inner())
}

fn listen(port: u16) -> io::Result<UdpSocket> {
    UdpSocket::bind((Ipv4Addr::UNSPECIFIED, port))
}

/// Answers for the name on the local network, with whichever address this computer
/// has at the time. Without it a phone still finds the addresses in its QR code.
fn publish(host: &str, port: u16) -> Option<ServiceDaemon> {
    let names = ServiceDaemon::new().ok()?;
    let instance = host.trim_end_matches(".local");
    let service = ServiceInfo::new(
        "_lmdecktools._udp.local.",
        instance,
        &format!("{host}."),
        "",
        port,
        None,
    )
    .ok()?
    .enable_addr_auto();
    names.register(service).ok()?;
    Some(names)
}

/// This computer's own addresses on local networks, leaving out VPN tunnels.
fn addresses() -> Vec<Ipv4Addr> {
    let interfaces = if_addrs::get_if_addrs().unwrap_or_default();
    let usable = interfaces
        .iter()
        .filter(|i| i.is_oper_up() && !i.is_loopback() && !i.is_p2p() && !i.is_link_local());
    usable
        .filter_map(|i| match i.ip() {
            IpAddr::V4(ip) => Some(ip),
            IpAddr::V6(_) => None,
        })
        .take(MAX_ADDRESSES)
        .collect()
}

/// The address this computer uses to reach another. No packet is sent.
fn address_towards(remote: SocketAddr) -> io::Result<IpAddr> {
    let socket = UdpSocket::bind((Ipv4Addr::UNSPECIFIED, 0))?;
    socket.connect(remote)?;
    Ok(socket.local_addr()?.ip())
}

struct Peer {
    rtc: Rtc,
    /// The address the phone's packets are sent to, which str0m wants to know.
    local: SocketAddr,
    /// The name the phone made up for this side. It tells connections apart.
    ours: String,
    channel: Option<ChannelId>,
    nonce: String,
    state: PeerState,
    outbox: VecDeque<(bool, Vec<u8>)>,
}

enum PeerState {
    /// Asked for a signature.
    Waiting {
        until: Instant,
    },
    Admitted {
        key: String,
    },
    /// Told why not, or that this is the end.
    Leaving {
        until: Instant,
    },
}

/// What a phone sends to prove who it is.
#[derive(Deserialize)]
struct Proof {
    #[serde(rename = "pub")]
    key: String,
    sig: String,
    #[serde(default)]
    token: String,
    #[serde(default)]
    label: String,
}

struct Server {
    socket: UdpSocket,
    port: u16,
    name: String,
    identity: Arc<Mutex<Identity>>,
    peers: HashMap<PeerId, Peer>,
    next_id: PeerId,
    /// Names of connections that ended. The phone keeps checking on them for a
    /// while, and must not take a new connection's answer for the old one's.
    ended: VecDeque<String>,
    notify: Box<dyn Fn(Notice) + Send>,
    crypto: Arc<CryptoProvider>,
}

impl Server {
    fn run(mut self, orders: Receiver<Order>) {
        let mut buffer = vec![0; 2048];
        loop {
            while let Ok(order) = orders.try_recv() {
                match order {
                    Order::Send(id, bytes) => {
                        if let Some(peer) = self.peers.get_mut(&id) {
                            peer.outbox.push_back((true, bytes));
                        }
                    }
                    Order::Close(id) => self.say_goodbye(id),
                    Order::Forget(key) => {
                        for id in self.connections_of(&key) {
                            self.say_goodbye(id);
                        }
                    }
                    Order::Stop => {
                        let now = Instant::now();
                        for id in self.peers.keys().copied().collect::<Vec<_>>() {
                            self.say_goodbye(id);
                            self.drive(id, now);
                        }
                        return;
                    }
                }
            }

            let now = Instant::now();
            let mut wake = now + IDLE;
            for id in self.peers.keys().copied().collect::<Vec<_>>() {
                match self.drive(id, now) {
                    Some(at) => wake = wake.min(at),
                    None => self.drop_peer(id),
                }
            }

            let wait = wake.saturating_duration_since(Instant::now());
            // Zero would mean waiting forever.
            let wait = wait.max(Duration::from_millis(1));
            if self.socket.set_read_timeout(Some(wait)).is_err() {
                return;
            }
            // An error is a timeout, or Windows passing on that an earlier packet
            // was not wanted. Neither says anything about the socket.
            if let Ok((length, from)) = self.socket.recv_from(&mut buffer) {
                self.receive(&buffer[..length], from);
            }
        }
    }

    fn receive(&mut self, bytes: &[u8], from: SocketAddr) {
        let Ok(contents) = bytes.try_into() else {
            return;
        };
        // A connection has its own address, so ask each with its own.
        let mut input = Receive {
            proto: Protocol::Udp,
            source: from,
            destination: from,
            contents,
        };
        for peer in self.peers.values_mut() {
            input.destination = peer.local;
            let packet = Input::Receive(Instant::now(), input);
            if peer.rtc.accepts(&packet) {
                if peer.rtc.handle_input(packet).is_err() {
                    peer.rtc.disconnect();
                }
                return;
            }
            let Input::Receive(_, back) = packet else {
                unreachable!()
            };
            input = back;
        }
        if let Some(mut peer) = self.greet(bytes, from) {
            input.destination = peer.local;
            if peer
                .rtc
                .handle_input(Input::Receive(Instant::now(), input))
                .is_ok()
            {
                self.peers.insert(self.next_id, peer);
                self.next_id += 1;
            }
        }
    }

    /// Starts a connection for a new caller. Its first packet names both sides,
    /// which is all there is to know about it yet.
    fn greet(&self, bytes: &[u8], from: SocketAddr) -> Option<Peer> {
        let message = StunMessage::parse(bytes).ok()?;
        if !message.is_binding_request() || self.peers.len() >= MAX_PEERS {
            return None;
        }
        let (ours, theirs) = message.split_username()?;
        if !is_ice_name(ours) || !is_ice_name(theirs) {
            return None;
        }
        // One connection per name: a caller whose first one ended starts over.
        if self.peers.values().any(|peer| peer.ours == ours)
            || self.ended.iter().any(|name| name == ours)
        {
            return None;
        }
        let identity = lock(&self.identity);
        // A device that never saw a QR code stops here.
        let password = identity.password();
        if !message.verify(password.as_bytes(), |key, parts| {
            self.crypto.sha1_hmac_provider.sha1_hmac(key, parts)
        }) {
            return None;
        }

        let local = SocketAddr::new(address_towards(from).ok()?, self.port);
        let now = Instant::now();
        let mut rtc = Rtc::builder()
            .set_crypto_provider(self.crypto.clone())
            .set_ice_lite(true)
            .set_local_ice_credentials(IceCreds {
                ufrag: ours.to_owned(),
                pass: password.to_owned(),
            })
            .set_dtls_cert(DtlsCert {
                certificate: identity.certificate.clone(),
                private_key: identity.private_key.clone(),
            })
            // The phone's certificate is new each time and unknown here. It proves
            // who it is with a signature instead, over this side's fingerprint.
            .set_fingerprint_verification(false)
            .build(now);
        rtc.add_local_candidate(Candidate::host(local, "udp").ok()?);
        let mut api = rtc.direct_api();
        api.set_remote_ice_credentials(IceCreds {
            ufrag: theirs.to_owned(),
            // This side only answers, so it never needs the phone's password.
            pass: random_token(),
        });
        api.set_remote_fingerprint(Fingerprint {
            hash_func: "sha-256".to_owned(),
            bytes: vec![0; 32],
        });
        api.start_dtls(false).ok()?;
        api.start_sctp(false);

        Some(Peer {
            rtc,
            local,
            ours: ours.to_owned(),
            channel: None,
            nonce: random_token(),
            state: PeerState::Waiting { until: now + OPEN },
            outbox: VecDeque::new(),
        })
    }

    /// Moves one connection forward, and says when to look again. None ends it.
    fn drive(&mut self, id: PeerId, now: Instant) -> Option<Instant> {
        let peer = self.peers.get_mut(&id)?;
        let deadline = match peer.state {
            PeerState::Waiting { until } | PeerState::Leaving { until } => Some(until),
            PeerState::Admitted { .. } => None,
        };
        if deadline.is_some_and(|until| until <= now) {
            return None;
        }
        peer.rtc.handle_input(Input::Timeout(now)).ok()?;
        loop {
            self.flush(id)?;
            let peer = self.peers.get_mut(&id)?;
            if !peer.rtc.is_alive() {
                return None;
            }
            match peer.rtc.poll_output().ok()? {
                Output::Timeout(at) => return Some(deadline.map_or(at, |until| at.min(until))),
                Output::Transmit(packet) => {
                    let _ = self.socket.send_to(&packet.contents, packet.destination);
                }
                Output::Event(Event::IceConnectionStateChange(
                    IceConnectionState::Disconnected,
                ))
                | Output::Event(Event::ChannelClose(_)) => return None,
                Output::Event(Event::ChannelOpen(channel, _)) => {
                    if peer.channel.is_none() {
                        peer.channel = Some(channel);
                        peer.state = PeerState::Waiting { until: now + PROVE };
                        let question = json!({ "t": "challenge", "nonce": peer.nonce });
                        peer.say(question);
                    }
                }
                Output::Event(Event::ChannelData(data)) => {
                    if data.binary {
                        if matches!(peer.state, PeerState::Admitted { .. }) {
                            (self.notify)(Notice::Data {
                                id,
                                bytes: data.data,
                            });
                        }
                    } else {
                        self.prove(id, &data.data);
                    }
                }
                Output::Event(_) => {}
            }
        }
    }

    fn flush(&mut self, id: PeerId) -> Option<()> {
        let peer = self.peers.get_mut(&id)?;
        let Some(channel) = peer.channel else {
            return Some(());
        };
        while let Some((binary, bytes)) = peer.outbox.front() {
            // Full: the rest goes once the phone has confirmed some of it.
            let Some(mut to) = peer.rtc.channel(channel) else {
                break;
            };
            if !to.write(*binary, bytes).ok()? {
                break;
            }
            peer.outbox.pop_front();
        }
        Some(())
    }

    fn prove(&mut self, id: PeerId, message: &[u8]) {
        let Some(peer) = self.peers.get_mut(&id) else {
            return;
        };
        // One question, one answer.
        if !matches!(peer.state, PeerState::Waiting { .. }) {
            return;
        }
        let Ok(proof) = serde_json::from_slice::<Proof>(message) else {
            return;
        };
        let admitted = lock(&self.identity).admit(
            &peer.nonce,
            &proof.key,
            &proof.sig,
            &proof.token,
            &proof.label,
        );
        let why = match admitted {
            Ok(Ok(first)) => {
                peer.say(json!({
                    "t": "ok",
                    "first": first,
                    "name": self.name,
                    // The phone keeps these for the next time it calls.
                    "a": addresses(),
                }));
                let key = proof.key;
                let label = lock(&self.identity)
                    .phones()
                    .get(&key)
                    .map_or_else(String::new, |phone| phone.label.clone());
                peer.state = PeerState::Admitted { key: key.clone() };
                // A phone that lost its network calls again before the old
                // connection has timed out here.
                for old in self.connections_of(&key) {
                    if old != id {
                        self.drop_peer(old);
                    }
                }
                (self.notify)(Notice::Open {
                    id,
                    key,
                    label,
                    first,
                });
                return;
            }
            Ok(Err(Refusal::BadSignature)) => "signature",
            Ok(Err(Refusal::NotPaired)) if proof.token.is_empty() => "not-paired",
            Ok(Err(Refusal::NotPaired)) => "used-code",
            Err(_) => "not-saved",
        };
        peer.say(json!({ "t": "refused", "why": why }));
        peer.state = PeerState::Leaving {
            until: Instant::now() + LINGER,
        };
    }

    fn connections_of(&self, key: &str) -> Vec<PeerId> {
        let same = |peer: &Peer| matches!(&peer.state, PeerState::Admitted { key: k } if k == key);
        let mine = self.peers.iter().filter(|(_, peer)| same(peer));
        mine.map(|(id, _)| *id).collect()
    }

    /// The phone hears at once that the connection is over, rather than finding out.
    fn say_goodbye(&mut self, id: PeerId) {
        let Some(peer) = self.peers.get_mut(&id) else {
            return;
        };
        if matches!(peer.state, PeerState::Admitted { .. }) {
            (self.notify)(Notice::Closed { id });
        }
        peer.outbox.clear();
        peer.say(json!({ "t": "bye" }));
        peer.state = PeerState::Leaving {
            until: Instant::now() + LINGER,
        };
    }

    fn drop_peer(&mut self, id: PeerId) {
        let Some(peer) = self.peers.remove(&id) else {
            return;
        };
        if matches!(peer.state, PeerState::Admitted { .. }) {
            (self.notify)(Notice::Closed { id });
        }
        self.ended.push_back(peer.ours);
        if self.ended.len() > MAX_ENDED {
            self.ended.pop_front();
        }
    }
}

impl Peer {
    fn say(&mut self, message: serde_json::Value) {
        self.outbox
            .push_back((false, message.to_string().into_bytes()));
    }
}

/// The characters ICE allows, and lengths a browser would use.
fn is_ice_name(name: &str) -> bool {
    (4..=64).contains(&name.len())
        && name
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'+' || b == b'/')
}
