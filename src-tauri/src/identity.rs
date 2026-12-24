//! Who this computer is to the phones paired with it (#11).
//!
//! It is kept apart from the decks folder on purpose: that folder may be copied,
//! backed up or put on a shared disk, and this file lets its reader act as this
//! computer.

use std::{
    collections::BTreeMap,
    fs, io,
    io::Write,
    path::{Path, PathBuf},
};

use aws_lc_rs::{
    constant_time::verify_slices_are_equal,
    digest::{digest, SHA256},
    rand,
    signature::{UnparsedPublicKey, ECDSA_P256_SHA256_FIXED},
};
use base64::{prelude::BASE64_URL_SAFE_NO_PAD, Engine};
use serde::{Deserialize, Serialize};

/// Kept apart from the other values a phone signs, now or later.
const SIGNED_PREFIX: &str = "lmdeck-pair-v1";

#[derive(Clone, Serialize, Deserialize)]
pub struct Phone {
    pub label: String,
}

#[derive(Serialize, Deserialize)]
struct Saved {
    /// DER, as base64url.
    certificate: String,
    private_key: String,
    /// The ICE password. It is in every QR code, so knowing it only gets a caller
    /// as far as being asked for a signature.
    password: String,
    /// A random `.local` name. WebKit looks up no other kind for WebRTC.
    host: String,
    port: Option<u16>,
    /// By public key.
    phones: BTreeMap<String, Phone>,
}

pub struct Identity {
    path: PathBuf,
    saved: Saved,
    pub certificate: Vec<u8>,
    pub private_key: Vec<u8>,
    /// SHA-256 of the certificate, as base64url.
    pub fingerprint: String,
    /// Lets one phone in, once. Not saved: a QR code is only good while it shows.
    token: String,
}

#[derive(Debug, PartialEq)]
pub enum Refusal {
    BadSignature,
    NotPaired,
}

impl Identity {
    pub fn load(path: &Path) -> io::Result<Self> {
        let saved: Saved = match fs::read(path) {
            Ok(raw) => serde_json::from_slice(&raw)?,
            Err(error) if error.kind() == io::ErrorKind::NotFound => Saved::create()?,
            Err(error) => return Err(error),
        };
        let certificate = decode(&saved.certificate)?;
        let identity = Self {
            path: path.to_owned(),
            private_key: decode(&saved.private_key)?,
            fingerprint: BASE64_URL_SAFE_NO_PAD.encode(digest(&SHA256, &certificate)),
            certificate,
            saved,
            token: random_token(),
        };
        identity.save()?;
        Ok(identity)
    }

    pub fn password(&self) -> &str {
        &self.saved.password
    }

    pub fn host(&self) -> &str {
        &self.saved.host
    }

    pub fn port(&self) -> Option<u16> {
        self.saved.port
    }

    pub fn set_port(&mut self, port: u16) -> io::Result<()> {
        if self.saved.port == Some(port) {
            return Ok(());
        }
        self.saved.port = Some(port);
        self.save()
    }

    pub fn phones(&self) -> &BTreeMap<String, Phone> {
        &self.saved.phones
    }

    pub fn forget(&mut self, key: &str) -> io::Result<()> {
        self.saved.phones.remove(key);
        self.save()
    }

    pub fn token(&self) -> &str {
        &self.token
    }

    /// Lets in a phone that is paired, or that holds the current QR code.
    pub fn admit(
        &mut self,
        nonce: &str,
        key: &str,
        signature: &str,
        token: &str,
        label: &str,
    ) -> io::Result<Result<bool, Refusal>> {
        if !self.verify(nonce, key, signature) {
            return Ok(Err(Refusal::BadSignature));
        }
        let first = !self.saved.phones.contains_key(key);
        if first {
            if verify_slices_are_equal(token.as_bytes(), self.token.as_bytes()).is_err() {
                return Ok(Err(Refusal::NotPaired));
            }
            self.token = random_token();
        }
        let label = clip(label);
        self.saved.phones.insert(key.to_owned(), Phone { label });
        self.save()?;
        Ok(Ok(first))
    }

    fn verify(&self, nonce: &str, key: &str, signature: &str) -> bool {
        let signed = format!("{SIGNED_PREFIX}|{}|{nonce}", self.fingerprint);
        let (Ok(key), Ok(signature)) = (decode(key), decode(signature)) else {
            return false;
        };
        UnparsedPublicKey::new(&ECDSA_P256_SHA256_FIXED, key)
            .verify(signed.as_bytes(), &signature)
            .is_ok()
    }

    fn save(&self) -> io::Result<()> {
        if let Some(dir) = self.path.parent() {
            fs::create_dir_all(dir)?;
        }
        let next = self.path.with_extension("tmp");
        let mut options = fs::OpenOptions::new();
        options.write(true).create(true).truncate(true);
        #[cfg(unix)]
        std::os::unix::fs::OpenOptionsExt::mode(&mut options, 0o600);
        let mut file = options.open(&next)?;
        file.write_all(&serde_json::to_vec_pretty(&self.saved)?)?;
        file.sync_all()?;
        fs::rename(next, &self.path)
    }
}

impl Saved {
    fn create() -> io::Result<Self> {
        let fail = |error: rcgen::Error| io::Error::other(error.to_string());
        let key = rcgen::KeyPair::generate_for(&rcgen::PKCS_ECDSA_P256_SHA256).map_err(fail)?;
        let mut params = rcgen::CertificateParams::new(Vec::new()).map_err(fail)?;
        // Phones know this certificate by its fingerprint, so replacing it would
        // end every pairing.
        params.not_after = rcgen::date_time_ymd(2100, 1, 1);
        params.distinguished_name = rcgen::DistinguishedName::new();
        params.serial_number = Some(random::<16>().to_vec().into());
        let certificate = params.self_signed(&key).map_err(fail)?;
        Ok(Self {
            certificate: BASE64_URL_SAFE_NO_PAD.encode(certificate.der()),
            private_key: BASE64_URL_SAFE_NO_PAD.encode(key.serialize_der()),
            password: hex(&random::<16>()),
            host: format!("{}.local", uuid_v4()),
            port: None,
            phones: BTreeMap::new(),
        })
    }
}

fn decode(text: &str) -> io::Result<Vec<u8>> {
    BASE64_URL_SAFE_NO_PAD
        .decode(text)
        .map_err(|error| io::Error::new(io::ErrorKind::InvalidData, error))
}

pub fn random<const N: usize>() -> [u8; N] {
    let mut bytes = [0; N];
    rand::fill(&mut bytes).expect("the system has no random numbers");
    bytes
}

pub fn random_token() -> String {
    BASE64_URL_SAFE_NO_PAD.encode(random::<12>())
}

fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|byte| format!("{byte:02x}")).collect()
}

fn uuid_v4() -> String {
    let mut bytes = random::<16>();
    bytes[6] = bytes[6] & 0x0f | 0x40;
    bytes[8] = bytes[8] & 0x3f | 0x80;
    let text = hex(&bytes);
    format!(
        "{}-{}-{}-{}-{}",
        &text[..8],
        &text[8..12],
        &text[12..16],
        &text[16..20],
        &text[20..]
    )
}

/// A name another device chose, for showing in a list.
fn clip(text: &str) -> String {
    let words: Vec<_> = text.split_whitespace().collect();
    words.join(" ").chars().take(60).collect()
}

#[cfg(test)]
mod tests {
    use aws_lc_rs::{
        rand::SystemRandom,
        signature::{EcdsaKeyPair, KeyPair, ECDSA_P256_SHA256_FIXED_SIGNING},
    };

    use super::*;

    struct TestPhone(EcdsaKeyPair);

    impl TestPhone {
        fn new() -> Self {
            Self(EcdsaKeyPair::generate(&ECDSA_P256_SHA256_FIXED_SIGNING).unwrap())
        }

        fn key(&self) -> String {
            BASE64_URL_SAFE_NO_PAD.encode(self.0.public_key())
        }

        fn sign(&self, identity: &Identity, nonce: &str) -> String {
            let text = format!("{SIGNED_PREFIX}|{}|{nonce}", identity.fingerprint);
            let signature = self.0.sign(&SystemRandom::new(), text.as_bytes());
            BASE64_URL_SAFE_NO_PAD.encode(signature.unwrap())
        }

        fn ask(&self, identity: &mut Identity, token: &str) -> Result<bool, Refusal> {
            let signature = self.sign(identity, "n");
            identity
                .admit("n", &self.key(), &signature, token, "Phone")
                .unwrap()
        }
    }

    #[test]
    fn a_code_admits_one_phone_and_it_is_remembered() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("pairing.json");
        let mut identity = Identity::load(&path).unwrap();
        let (first, second) = (TestPhone::new(), TestPhone::new());
        let token = identity.token().to_owned();

        assert_eq!(first.ask(&mut identity, "wrong"), Err(Refusal::NotPaired));
        assert_eq!(first.ask(&mut identity, &token), Ok(true));
        assert_eq!(second.ask(&mut identity, &token), Err(Refusal::NotPaired));

        let mut again = Identity::load(&path).unwrap();
        assert_eq!(again.fingerprint, identity.fingerprint);
        assert_eq!(again.host(), identity.host());
        assert_eq!(first.ask(&mut again, ""), Ok(false));
        again.forget(&first.key()).unwrap();
        assert_eq!(first.ask(&mut again, ""), Err(Refusal::NotPaired));
    }

    #[test]
    fn a_signature_is_only_good_for_its_own_question() {
        let dir = tempfile::tempdir().unwrap();
        let mut identity = Identity::load(&dir.path().join("pairing.json")).unwrap();
        let phone = TestPhone::new();
        let signature = phone.sign(&identity, "earlier");
        let token = identity.token().to_owned();
        let answer = identity
            .admit("now", &phone.key(), &signature, &token, "")
            .unwrap();
        assert_eq!(answer, Err(Refusal::BadSignature));
        assert_eq!(identity.token(), token);
    }

    #[test]
    fn the_name_is_one_an_iphone_looks_up() {
        let uuid = uuid_v4();
        assert_eq!(uuid.len(), 36);
        assert_eq!(&uuid[14..15], "4");
        assert!("89ab".contains(&uuid[19..20]));
    }
}
