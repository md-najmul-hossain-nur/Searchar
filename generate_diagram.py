import json
import urllib.request
import os

mermaid_code = """graph TD
    %%{init: {'theme': 'base', 'themeVariables': { 'fontFamily': 'system-ui, -apple-system, sans-serif', 'fontSize': '13px', 'lineColor': '#718096' }}}%%

    subgraph pres["🖥️ Presentation Layer (Client)"]
        Users["👤 Users<br/>(Public, Volunteer, Police, Admin)"]
        UI["🌐 Web Interface<br/>(HTML5 / CSS3 / ES6+)"]
    end

    subgraph app["⚙️ Application Layer (XAMPP Server)"]
        PHP["🐘 PHP Backend<br/>(API & Session Controller)"]
        UI_Assets["📁 Static Assets<br/>(Assets & Layouts)"]
    end

    subgraph ai["🧠 AI Microservice Layer (Python)"]
        Flask["🐍 Flask REST API<br/>(Port 5001)"]
        FaceRec["👤 Face Recognition<br/>(DeepFace & dlib)"]
        FireDetect["🔥 Incident Detection<br/>(OpenCV)"]
    end

    subgraph storage["💾 Data Storage Layer"]
        MySQL["🛢️ MySQL Database<br/>(searchar DB)"]
        LocalUploads["📂 Local File System<br/>(Uploads & Camera Feeds)"]
    end

    %% Connections with description
    Users <-->|"Interacts / Inputs"| UI
    UI -->|"HTTP Requests"| PHP
    UI -->|"Loads"| UI_Assets
    
    PHP <-->|"PDO Queries"| MySQL
    PHP <-->|"Reads/Writes files"| LocalUploads
    
    PHP <-->|"REST API Requests"| Flask
    Flask -->|"Runs Inference"| FaceRec
    Flask -->|"Analyzes Feeds"| FireDetect
    
    Flask <-->|"Saves/Queries Results"| MySQL
    Flask <-->|"Accesses Media Files"| LocalUploads

    %% Style Subgraphs
    style pres fill:#FFF5F5,stroke:#FEB2B2,stroke-width:2px,rx:10px,ry:10px
    style app fill:#EBF8FF,stroke:#90CDF4,stroke-width:2px,rx:10px,ry:10px
    style ai fill:#F3E8FF,stroke:#D6BCFA,stroke-width:2px,rx:10px,ry:10px
    style storage fill:#F0FFF4,stroke:#9AE6B4,stroke-width:2px,rx:10px,ry:10px

    %% Style Nodes
    classDef clientNode fill:#FFFFFF,stroke:#E53E3E,stroke-width:1.5px,rx:5px,ry:5px;
    classDef webNode fill:#FFFFFF,stroke:#3182CE,stroke-width:1.5px,rx:5px,ry:5px;
    classDef aiNode fill:#FFFFFF,stroke:#805AD5,stroke-width:1.5px,rx:5px,ry:5px;
    classDef dbNode fill:#FFFFFF,stroke:#38A169,stroke-width:1.5px,rx:5px,ry:5px;

    class Users,UI clientNode;
    class PHP,UI_Assets webNode;
    class Flask,FaceRec,FireDetect aiNode;
    class MySQL,LocalUploads dbNode;
"""

print("Requesting PNG from Kroki.io...")
data = json.dumps({"diagram_source": mermaid_code})
headers = {
    "Content-Type": "application/json",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
}
req = urllib.request.Request("https://kroki.io/mermaid/png", data=data.encode("utf-8"), headers=headers)

try:
    with urllib.request.urlopen(req) as response:
        with open("System_Architecture.png", "wb") as f:
            f.write(response.read())
    print("Success! Image saved as System_Architecture.png")
except Exception as e:
    print(f"Failed to generate image: {e}")
    # Let's try mermaid.ink as a fallback
    print("Trying mermaid.ink...")
    import base64
    # mermaid.ink uses base64 encoded strings
    encoded = base64.urlsafe_b64encode(mermaid_code.encode("utf-8")).decode("utf-8")
    req_ink = urllib.request.Request(f"https://mermaid.ink/img/{encoded}", headers=headers)
    try:
        with urllib.request.urlopen(req_ink) as response:
            with open("System_Architecture.png", "wb") as f:
                f.write(response.read())
        print("Success with mermaid.ink! Image saved as System_Architecture.png")
    except Exception as e2:
        print(f"Failed with mermaid.ink as well: {e2}")

