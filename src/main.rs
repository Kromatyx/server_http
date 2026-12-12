use std::ffi::OsStr;
use std::path::Path;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::fs;

enum ResponeType {
    Text,
    Html,
    Css,
    Javascript,
    Icon
}

impl ResponeType{
    fn response_type(&self) -> &str{
        match self {
            ResponeType::Text => "text/plain; charset=utf-8",
            ResponeType::Html => "text/html; charset=utf-8",
            ResponeType::Css => "text/css; charset=utf-8",
            ResponeType::Javascript => "text/javascript; charset=utf-8",
            ResponeType::Icon => "image/x-icon"
        }
    }
}

fn get_response_type(path:&str) -> Option<ResponeType> {
    let file_extension = Path::new(path).extension().and_then(OsStr::to_str)?;
    match file_extension {
        "html" => Some(ResponeType::Html),
        "css" => Some(ResponeType::Css),
        "js" => Some(ResponeType::Javascript),
        "ico" => Some(ResponeType::Icon),
        _ => None
    }
}

fn send_response(mut stream:TcpStream, respone_type:ResponeType, body: &[u8]) -> std::io::Result<()> {

    let response_header = format!(
        "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nContent-Type: {}\r\nConnection: close\r\n\r\n",
        body.len(),
        respone_type.response_type(),
    );

    stream.write_all(response_header.as_bytes())?;
    stream.write_all(body)?;
    Ok(())
}

fn handle_client(mut stream: TcpStream) -> std::io::Result<()> {
    // Reading
    let mut buffer = [0; 1024];
    let n =stream.read(&mut buffer)?;

    let request = String::from_utf8_lossy(&buffer[..n]);
    // println!("{:?}", request);

    let mut request_parts = request.split_whitespace();

    let (Some(method), Some(target)) = (request_parts.next(), request_parts.next()) else {
        println!("Requête invalide");
        return Ok(());
    };
    let mut path = format!("./website{}", target);

    // Writing 
    match method {
        "GET" => {
            if path == "./website/"{
                path.push_str("index.html");
            }
            if !path.contains("..") {
                let body = fs::read(&path).unwrap_or(b"Erreur 404\n".to_vec());
                send_response(stream, get_response_type(&path).unwrap_or(ResponeType::Text), &body)?;
            } else {
                send_response(stream, ResponeType::Text, "Chemin invalide retour arrière demandé\n".as_bytes())?;
            }  
        },
        _ => println!("Methode non supportée")
    }

    return Ok(());
}

fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:8080")?;

    for stream in listener.incoming() {
        handle_client(stream?)?;
    }

    return Ok(());
}
