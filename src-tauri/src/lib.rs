use std::fs;
use std::path::Path;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn list_files(dir: &str) -> Result<Vec<String>, String> {
    println!("Listing files in directory: {}", dir);
    let paths = fs::read_dir(dir).map_err(|e| {
        println!("Error reading directory: {}", e);
        e.to_string()
    })?;
    let mut files = Vec::new();
    for path in paths {
        let path = path.map_err(|e| e.to_string())?.path();
        if path.is_file() {
            if let Some(extension) = path.extension().and_then(|s| s.to_str()) {
                if extension == "md" {
                    if let Some(name) = path.file_name().and_then(|s| s.to_str()) {
                        files.push(name.to_string());
                    }
                }
            }
        }
    }
    println!("Found {} markdown files", files.len());
    Ok(files)
}

#[tauri::command]
fn read_file(path: &str) -> Result<String, String> {
    fs::read_to_string(path).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_file(path: &str, content: &str) -> Result<(), String> {
    fs::write(path, content).map_err(|e| e.to_string())
}

#[tauri::command]
fn create_file(path: &str, filename: &str) -> Result<(), String> {
    println!("Creating file: {}/{}", path, filename);
    let full_path = Path::new(path).join(filename);
    if full_path.exists() {
        println!("File already exists");
        return Err("File already exists".to_string());
    }
    match fs::write(&full_path, "") {
        Ok(_) => {
            println!("File created successfully");
            Ok(())
        }
        Err(e) => {
            println!("Error creating file: {}", e);
            Err(e.to_string())
        }
    }
}

#[tauri::command]
fn rename_file(path: &str, new_name: &str) -> Result<(), String> {
    let old_path = Path::new(path);
    let new_path = old_path.with_file_name(new_name);
    if new_path.exists() {
        return Err("File with that name already exists".to_string());
    }
    fs::rename(old_path, new_path).map_err(|e| e.to_string())
}

#[tauri::command]
fn delete_file(path: &str) -> Result<(), String> {
    fs::remove_file(path).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![greet, list_files, read_file, save_file, create_file, rename_file, delete_file])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
