use portopus_core::model::Program;
use portopus_core::{Error, Result};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

/// Opens in a text editor. The program associated with the extension is not used: a `.bat` or
/// `.lnk` coming from a server would be executed.
pub fn open_in_editor(path: &Path, editor: Option<&str>) -> Result<()> {
    let mut command = match editor.filter(|e| !e.trim().is_empty()) {
        // On macOS a chosen editor is an `.app` folder.
        Some(app) if cfg!(target_os = "macos") && app.trim_end_matches('/').ends_with(".app") => {
            let mut c = Command::new("open");
            c.args(["-a", app]);
            c
        }
        Some(program) => Command::new(program),
        None => default_editor(),
    };
    let mut child = command
        .arg(path)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|e| {
            let e = Error::from(e);
            Error::new(e.code, format!("could not start the editor: {}", e.message))
        })?;
    // Waits for the end so as not to leave a zombie process on Unix.
    std::thread::spawn(move || child.wait());
    Ok(())
}

fn default_editor() -> Command {
    if cfg!(windows) {
        Command::new("notepad.exe")
    } else if cfg!(target_os = "macos") {
        let mut c = Command::new("open");
        c.arg("-t");
        c
    } else {
        Command::new("xdg-open")
    }
}

/// Name, and where each system keeps it: below one of the program folders on Windows, the `.app` on
/// macOS and the command on Linux. Editors that run inside a terminal are left out: there is no
/// window for them.
const EDITORS: &[(&str, &[&str], &str, &[&str])] = &[
    (
        "Visual Studio Code",
        &["Microsoft VS Code/Code.exe"],
        "Visual Studio Code.app",
        &["code"],
    ),
    (
        "VS Code Insiders",
        &["Microsoft VS Code Insiders/Code - Insiders.exe"],
        "Visual Studio Code - Insiders.app",
        &["code-insiders"],
    ),
    (
        "VSCodium",
        &["VSCodium/VSCodium.exe"],
        "VSCodium.app",
        &["codium"],
    ),
    ("Cursor", &["cursor/Cursor.exe"], "Cursor.app", &["cursor"]),
    (
        "Windsurf",
        &["Windsurf/Windsurf.exe"],
        "Windsurf.app",
        &["windsurf"],
    ),
    ("Zed", &["Zed/Zed.exe"], "Zed.app", &["zed", "zeditor"]),
    (
        "Sublime Text",
        &[
            "Sublime Text/sublime_text.exe",
            "Sublime Text 3/sublime_text.exe",
        ],
        "Sublime Text.app",
        &["subl"],
    ),
    ("Notepad++", &["Notepad++/notepad++.exe"], "", &[]),
    ("BBEdit", &[], "BBEdit.app", &[]),
    ("CotEditor", &[], "CotEditor.app", &[]),
    ("Kate", &[], "", &["kate"]),
    ("GNOME Text Editor", &[], "", &["gnome-text-editor"]),
    ("gedit", &[], "", &["gedit"]),
    ("Mousepad", &[], "", &["mousepad"]),
];

pub fn installed_editors() -> Vec<Program> {
    find_editors(&program_folders())
}

/// Folders where the programs of this system are, by preference.
fn program_folders() -> Vec<PathBuf> {
    let var = |name: &str| std::env::var_os(name).map(PathBuf::from);
    if cfg!(windows) {
        let own = var("LOCALAPPDATA").map(|p| p.join("Programs"));
        let shared = ["ProgramFiles", "ProgramW6432", "ProgramFiles(x86)"].map(var);
        own.into_iter()
            .chain(shared.into_iter().flatten())
            .collect()
    } else if cfg!(target_os = "macos") {
        let own = var("HOME").map(|p| p.join("Applications"));
        std::iter::once("/Applications".into()).chain(own).collect()
    } else {
        var("PATH")
            .map(|p| std::env::split_paths(&p).collect())
            .unwrap_or_default()
    }
}

fn find_editors(folders: &[PathBuf]) -> Vec<Program> {
    EDITORS
        .iter()
        .filter_map(|(name, windows, app, linux)| {
            let places: &[&str] = if cfg!(windows) {
                windows
            } else if cfg!(target_os = "macos") {
                if app.is_empty() {
                    &[]
                } else {
                    std::slice::from_ref(app)
                }
            } else {
                linux
            };
            let path = folders
                .iter()
                .flat_map(|dir| places.iter().map(move |place| dir.join(place)))
                .find(|path| path.exists())?;
            // `join` keeps the slashes of the table.
            let path: PathBuf = path.components().collect();
            Some(Program {
                name: (*name).to_owned(),
                path: path.to_str()?.to_owned(),
            })
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_only_the_editors_that_are_there() {
        let place = if cfg!(windows) {
            "Notepad++/notepad++.exe"
        } else if cfg!(target_os = "macos") {
            "Zed.app"
        } else {
            "kate"
        };
        let (empty, full) = (tempfile::tempdir().unwrap(), tempfile::tempdir().unwrap());
        let path = full.path().join(place);
        std::fs::create_dir_all(path.parent().unwrap()).unwrap();
        std::fs::write(&path, "").unwrap();
        let folders = [empty.path().to_owned(), full.path().to_owned()];
        let found = find_editors(&folders);
        assert_eq!(found.len(), 1);
        assert_eq!(Path::new(&found[0].path), path);
        assert!(find_editors(&folders[..1]).is_empty());
    }
}
