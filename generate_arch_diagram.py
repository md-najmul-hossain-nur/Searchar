from PIL import Image, ImageDraw, ImageFont
import os, math

W, H = 3200, 2600
img = Image.new("RGB", (W, H), "#F0F2F5")
draw = ImageDraw.Draw(img)

# ── Fonts ──────────────────────────────────────────────────────────────────
def font(size, bold=False):
    tries = []
    if bold:
        tries = [r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\calibrib.ttf",
                 r"C:\Windows\Fonts\verdanab.ttf"]
    else:
        tries = [r"C:\Windows\Fonts\arial.ttf", r"C:\Windows\Fonts\calibri.ttf",
                 r"C:\Windows\Fonts\verdana.ttf"]
    for p in tries:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

F_BANNER = font(52, True)
F_LAYER  = font(34, True)
F_HEAD   = font(30, True)
F_SUB    = font(24, True)
F_BODY   = font(21)
F_SMALL  = font(18)
F_TINY   = font(15)

# ── Colours ────────────────────────────────────────────────────────────────
ORANGE  = "#FF6B00"; OL = "#FFF3E8"; OD = "#CC5500"
BLUE    = "#1565C0"; BL = "#E3F2FD"
GREEN   = "#2E7D32"; GL = "#E8F5E9"
PURPLE  = "#6A1B9A"; PL = "#F3E5F5"
RED     = "#C62828"; RL = "#FFEBEE"
GREY    = "#546E7A"; GREYLT = "#ECEFF1"
TEAL    = "#00695C"; TL = "#E0F2F1"
AMBER   = "#E65100"; AL = "#FFF8E1"
WHITE   = "#FFFFFF"; DARK = "#1A1A2E"; LINE = "#78909C"
BG      = "#F0F2F5"

# ── Helpers ────────────────────────────────────────────────────────────────
def rr(x1,y1,x2,y2, fill, outline=None, r=14, bw=2):
    draw.rounded_rectangle([x1,y1,x2,y2], radius=r, fill=fill,
                           outline=outline or fill, width=bw)

def tc(txt, cx, cy, f, col=DARK):
    bb = draw.textbbox((0,0), txt, font=f)
    w,h = bb[2]-bb[0], bb[3]-bb[1]
    draw.text((cx-w//2, cy-h//2), txt, fill=col, font=f)

def tl(txt, x, y, f, col=DARK):
    draw.text((x,y), txt, fill=col, font=f)

def shadow_rect(x1,y1,x2,y2, fill, outline, r=14):
    # drop shadow
    draw.rounded_rectangle([x1+6,y1+6,x2+6,y2+6], radius=r, fill="#00000018")
    rr(x1,y1,x2,y2, fill, outline, r, 2)

def arrow_v(x, y1, y2, col=LINE, w=3):
    draw.line([(x,y1),(x,y2)], fill=col, width=w)
    for dx in [-8,0,8]: draw.line([(x,y2),(x-dx,y2-14)], fill=col, width=w)

def label_chip(x,y, txt, bg, fg=WHITE, f=None):
    if f is None: f=F_TINY
    bb = draw.textbbox((0,0), txt, font=f)
    tw = bb[2]-bb[0]+20; th = bb[3]-bb[1]+10
    rr(x, y, x+tw, y+th, bg, bg, r=6)
    tl(txt, x+10, y+5, f, fg)
    return tw

# ════════════════════════════════════════════════════════════════════════════
# 0 — BANNER
# ════════════════════════════════════════════════════════════════════════════
rr(0,0,W,100, ORANGE, ORANGE, r=0)
tc("SEARCHAR  —  System Architecture  (Section 3.2)", W//2, 50, F_BANNER, WHITE)

# Subtitle strip
rr(0,100,W,134, "#CC5500", "#CC5500", r=0)
tc("React Native (Expo)  •  PHP 8 / XAMPP  •  MySQL InnoDB  •  REST + Bearer Token  •  4 User Roles", W//2, 117, F_SMALL, "#FFD0A0")

# ════════════════════════════════════════════════════════════════════════════
# LAYER BAND helper
# ════════════════════════════════════════════════════════════════════════════
def layer_band(y, h, bg, outline, label, col):
    rr(0, y, W, y+h, bg, outline, r=0, bw=0)
    # left accent bar
    rr(0, y, 44, y+h, col, col, r=0)
    # rotated label
    tmp = Image.new("RGBA", (h-20, 38), (0,0,0,0))
    td  = ImageDraw.Draw(tmp)
    td.text((10,4), label, fill=WHITE, font=F_SMALL)
    rot = tmp.rotate(90, expand=True)
    img.paste(rot, (4, y+10), rot)

# ════════════════════════════════════════════════════════════════════════════
# 1 — CLIENT LAYER  y=134..580
# ════════════════════════════════════════════════════════════════════════════
CY, CH = 134, 460
layer_band(CY, CH, OL, ORANGE, "CLIENT  LAYER", ORANGE)

# Section heading
tl("① CLIENT LAYER", 58, CY+14, F_LAYER, ORANGE)

# ── Mobile App ──────────────────────────────────────────────────────────────
MX1,MY1,MX2,MY2 = 58, CY+62, 1480, CY+440
shadow_rect(MX1,MY1,MX2,MY2, WHITE, ORANGE)
rr(MX1,MY1,MX2,MY1+52, ORANGE,ORANGE, r=14)
rr(MX1,MY1+38,MX2,MY1+52, ORANGE,ORANGE, r=0)  # square bottom
tc("📱  MOBILE APPLICATION", (MX1+MX2)//2, MY1+26, F_HEAD, WHITE)

# Role pills
roles = [("User","#FF6B00"),("Volunteer","#2E7D32"),("Police Officer","#1565C0"),("Camera Contrib.","#6A1B9A")]
pill_w = (MX2-MX1-80)//4 - 8
for i,(name,col) in enumerate(roles):
    px = MX1+20 + i*(pill_w+10)
    rr(px, MY1+62, px+pill_w, MY1+104, col+"30", col, r=10)
    tc(name, px+pill_w//2, MY1+83, F_BODY, col)

# Tech stack — 2 columns
stack_l = [
    "🔄  State:       Zustand",
    "📡  API Cache:   TanStack React Query",
    "🗺  Navigation: React Navigation",
    "                (Stack + Bottom Tabs)",
    "🔐  Auth Store:  expo-secure-store",
    "📷  Media:       expo-image-picker",
    "📍  Location:   expo-location",
]
stack_r = [
    "🏠  User Home → Feed, Missing, Donate",
    "🛡  Volunteer → Missions, Proofs, XP",
    "🚔  Police → Cases, Broadcast, RedZone",
    "📹  Camera → Feeds, Earnings, Withdraw",
    "🌐  Community Feed (all 4 roles)",
    "🔔  Push + In-app Notifications",
    "🗺  Emergency Map (Nearby Services)",
]
mid = (MX1+MX2)//2
for i,ln in enumerate(stack_l):
    tl(ln, MX1+20, MY1+116+i*39, F_BODY, DARK if not ln.startswith(" ") else GREY)
for i,ln in enumerate(stack_r):
    tl(ln, mid+20, MY1+116+i*39, F_BODY, DARK)

# divider
draw.line([(mid,MY1+110),(mid,MY2-16)], fill=GREYLT, width=2)

# ── Website ─────────────────────────────────────────────────────────────────
WX1,WY1,WX2,WY2 = 1510, CY+62, 3140, CY+440
shadow_rect(WX1,WY1,WX2,WY2, WHITE, BLUE)
rr(WX1,WY1,WX2,WY1+52, BLUE,BLUE, r=14)
rr(WX1,WY1+38,WX2,WY1+52, BLUE,BLUE, r=0)
tc("🌐  WEB APPLICATION", (WX1+WX2)//2, WY1+26, F_HEAD, WHITE)

# Admin panel sub-box
AX1,AY1,AX2,AY2 = WX1+20, WY1+62, (WX1+WX2)//2-10, WY2-20
shadow_rect(AX1,AY1,AX2,AY2, RL, RED)
rr(AX1,AY1,AX2,AY1+38, RED,RED, r=10)
rr(AX1,AY1+24,AX2,AY1+38, RED,RED, r=0)
tc("🔑 Admin Panel", (AX1+AX2)//2, AY1+19, F_SUB, WHITE)
admin_items = ["📊 Dashboard & Analytics","✅ Post Moderation (approve/reject)",
               "👥 User & Role Management","📢 Emergency Broadcast Control",
               "📋 Volunteer Proof Review","💰 Donation Reports"]
for i,it in enumerate(admin_items):
    tl(it, AX1+16, AY1+50+i*47, F_BODY, DARK)

# Public site sub-box
PX1,PY1,PX2,PY2 = (WX1+WX2)//2+10, WY1+62, WX2-20, WY2-20
shadow_rect(PX1,PY1,PX2,PY2, BL, BLUE)
rr(PX1,PY1,PX2,PY1+38, BLUE,BLUE, r=10)
rr(PX1,PY1+24,PX2,PY1+38, BLUE,BLUE, r=0)
tc("👥 Public Website", (PX1+PX2)//2, PY1+19, F_SUB, WHITE)
pub_items = ["🔍 Missing Persons (search/report)","📰 Community Feed (view/post)",
             "💳 Donation Portal (bKash/Nagad)","🚨 Emergency Alerts & Broadcasts",
             "📸 CCTV Feed Viewer (approved)","🏆 Volunteer Leaderboard & XP"]
for i,it in enumerate(pub_items):
    tl(it, PX1+16, PY1+50+i*47, F_BODY, DARK)

# ════════════════════════════════════════════════════════════════════════════
# 2 — COMMUNICATION LAYER  y=594..700
# ════════════════════════════════════════════════════════════════════════════
CY2, CH2 = 594, 120
layer_band(CY2, CH2, "#F5F5F5", GREY, "COMMUNICATION", GREY)
tl("② COMMUNICATION  /  TRANSPORT", 58, CY2+12, F_LAYER, GREY)

# Mobile bearer
shadow_rect(80, CY2+50, 1440, CY2+104, OL, ORANGE, r=10)
tc("📱 → HTTPS   |   Bearer Token Authentication   |   JSON + multipart/form-data",
   760, CY2+77, F_BODY, ORANGE)

# Web session
shadow_rect(1520, CY2+50, 3120, CY2+104, BL, BLUE, r=10)
tc("🌐 → HTTPS   |   PHP Session Cookies   |   JSON + HTML Form POST",
   2320, CY2+77, F_BODY, BLUE)

# Arrows from clients down
arrow_v((MX1+MX2)//2, MY2, CY2+50, ORANGE, 3)
arrow_v((WX1+WX2)//2, WY2, CY2+50, BLUE, 3)

# ════════════════════════════════════════════════════════════════════════════
# 3 — BACKEND LAYER  y=714..1180
# ════════════════════════════════════════════════════════════════════════════
BY, BH = 714, 480
layer_band(BY, BH, GL, GREEN, "BACKEND", GREEN)
tl("③ BACKEND  —  XAMPP  (Apache 2.4  +  PHP 8.x)", 58, BY+14, F_LAYER, GREEN)

# ── Mobile REST API ──────────────────────────────────────────────────────────
BX1,BB1,BX2,BB2 = 58, BY+62, 1180, BY+460
shadow_rect(BX1,BB1,BX2,BB2, WHITE, GREEN)
rr(BX1,BB1,BX2,BB1+48, GREEN,GREEN, r=12)
rr(BX1,BB1+34,BX2,BB1+48, GREEN,GREEN, r=0)
tc("📡  MOBILE REST API  ( mobile_*.php )", (BX1+BX2)//2, BB1+24, F_HEAD, WHITE)

rr(BX1+12,BB1+58,BX2-12,BB1+86, GL, GREEN+"66", r=8)
tc("Auth Middleware: mobile_auth.php  →  Bearer Token validation from mobile_tokens table",
   (BX1+BX2)//2, BB1+72, F_SMALL, GREEN)

mob_eps = [
    ("mobile_login.php","Login + token issuance"),
    ("mobile_register.php","Register (all 4 roles)"),
    ("mobile_feed.php","Community feed + liked_by_me"),
    ("mobile_save_post.php","Create post (pending→admin)"),
    ("mobile_post_interactions.php","Like & comment endpoints"),
    ("mobile_missing.php","Missing persons CRUD"),
    ("mobile_volunteer.php","Missions, proofs, XP, ranks"),
    ("mobile_police.php","Cases & broadcasts"),
    ("mobile_redzone.php","Crime incidents by time filter"),
    ("mobile_volunteer_proofs.php","Accept/reject proof submissions"),
    ("mobile_camera.php","CCTV feeds + earnings calc"),
    ("mobile_withdraw.php","Withdrawal request (bKash/Nagad)"),
    ("mobile_profile.php","Profile get/update + photo upload"),
    ("mobile_change_password.php","Password change (hashed)"),
    ("mobile_donation.php","Submit & fetch donations"),
    ("mobile_notifications.php","Unread count + mark read"),
]
cols2 = (BX2-BX1-30)//2
for i,(ep,desc) in enumerate(mob_eps):
    col_x = BX1+14 + (i%2)*( cols2+2 )
    row_y = BB1+96 + (i//2)*44
    rr(col_x, row_y, col_x+cols2-4, row_y+36, GL, GREEN+"44", r=7)
    tl(ep, col_x+8, row_y+4, F_SMALL, GREEN)
    tl(desc, col_x+8, row_y+22, F_TINY, GREY)

# ── Web API ──────────────────────────────────────────────────────────────────
WBX1,WBB1,WBX2,WBB2 = 1210, BY+62, 2360, BY+460
shadow_rect(WBX1,WBB1,WBX2,WBB2, WHITE, BLUE)
rr(WBX1,WBB1,WBX2,WBB1+48, BLUE,BLUE, r=12)
rr(WBX1,WBB1+34,WBX2,WBB1+48, BLUE,BLUE, r=0)
tc("🖥  WEB API  ( *.php + admin_*.php )", (WBX1+WBX2)//2, WBB1+24, F_HEAD, WHITE)

rr(WBX1+12,WBB1+58,WBX2-12,WBB1+86, BL, BLUE+"66", r=8)
tc("Auth: $_SESSION['role'] + $_SESSION['user_id']  —  PHP session-based role gate",
   (WBX1+WBX2)//2, WBB1+72, F_SMALL, BLUE)

web_eps = [
    ("save_post.php","Create post (session auth)"),
    ("fetch_latest_approved_posts.php","Approved posts feed"),
    ("post_interactions.php","Like / comment (session)"),
    ("save_donation.php","bKash donation record"),
    ("fetch_missing_persons.php","Missing list (public)"),
    ("admin_fetch_pending_posts.php","Posts awaiting approval"),
    ("admin_update_post_status.php","Approve or reject posts"),
    ("admin_broadcast.php","Police broadcast to users"),
    ("admin_donations_report.php","Donation analytics"),
    ("admin_fetch_admin_posts_activity.php","Activity log"),
]
wc = (WBX2-WBX1-30)//2
for i,(ep,desc) in enumerate(web_eps):
    cx = WBX1+14 + (i%2)*(wc+2)
    ry = WBB1+96 + (i//2)*44
    rr(cx, ry, cx+wc-4, ry+36, BL, BLUE+"44", r=7)
    tl(ep, cx+8, ry+4, F_SMALL, BLUE)
    tl(desc, cx+8, ry+22, F_TINY, GREY)

# ── Auth Strategy ─────────────────────────────────────────────────────────────
AUX1,AUU1,AUX2,AUU2 = 2390, BY+62, 3140, BY+460
shadow_rect(AUX1,AUU1,AUX2,AUU2, WHITE, PURPLE)
rr(AUX1,AUU1,AUX2,AUU1+48, PURPLE,PURPLE, r=12)
rr(AUX1,AUU1+34,AUX2,AUU1+48, PURPLE,PURPLE, r=0)
tc("🔒  AUTH STRATEGY", (AUX1+AUX2)//2, AUU1+24, F_HEAD, WHITE)

auth_rows = [
    ("📱 Mobile App","Bearer Token","mobile_tokens table","30-day expiry,\nauto-slide on activity",ORANGE),
    ("🌐 Website","PHP Session","$_SESSION\n['user_id']","Server-side,\nrole-gated pages",BLUE),
    ("🔑 Admin Panel","PHP Session","$_SESSION\n['admin']","Separate admin\ncredential check",RED),
]
for i,(who,method,store,note,col) in enumerate(auth_rows):
    ay = AUU1+60 + i*128
    rr(AUX1+14, ay, AUX2-14, ay+116, col+"15", col, r=10)
    tc(who, (AUX1+AUX2)//2, ay+18, F_SUB, col)
    rr(AUX1+24, ay+36, AUX2-24, ay+60, col+"30", col+"66", r=6)
    tc(f"Method: {method}", (AUX1+AUX2)//2, ay+48, F_SMALL, col)
    for j,ln in enumerate(store.split('\n')):
        tl(ln, AUX1+24, ay+68+j*18, F_TINY, DARK)
    for j,ln in enumerate(note.split('\n')):
        tl(ln, AUX1+24+180, ay+68+j*18, F_TINY, GREY)

# Arrows
arrow_v(760, CY2+104, BY+62, GREEN, 3)
arrow_v(2320, CY2+104, BY+62, GREEN, 3)

# ════════════════════════════════════════════════════════════════════════════
# 4 — DATABASE LAYER  y=1194..1570
# ════════════════════════════════════════════════════════════════════════════
DY, DH = 1194, 396
layer_band(DY, DH, PL, PURPLE, "DATABASE", PURPLE)
tl("④ DATABASE  —  MySQL 8.x  ( InnoDB Engine )", 58, DY+14, F_LAYER, PURPLE)

db_groups = [
    ("👥 Users & Auth", ORANGE, ["users","volunteers","policemen","camera_contributors","mobile_tokens","user_combo_roles"]),
    ("📝 Content & Posts", BLUE, ["posts","post_likes","post_comments","missing_persons","crime_reports"]),
    ("🏃 Volunteer Ops", GREEN, ["volunteer_missions","volunteer_applications","broadcast_alerts"]),
    ("📹 Camera & CCTV", PURPLE, ["camera_feeds","cctv_snapshots","withdrawal_requests"]),
    ("💰 Finance", RED, ["donations","earnings_log"]),
    ("🔔 Notifications", TEAL, ["user_notifications"]),
]
gw = (W-116)//len(db_groups) - 10
for i,(title,col,tables) in enumerate(db_groups):
    gx = 58 + i*(gw+10)
    gy = DY+54
    shadow_rect(gx, gy, gx+gw, DY+370, col+"18", col, r=12)
    rr(gx, gy, gx+gw, gy+42, col, col, r=12)
    rr(gx, gy+28, gx+gw, gy+42, col, col, r=0)
    tc(title, gx+gw//2, gy+21, F_BODY, WHITE)
    for j,tbl in enumerate(tables):
        ty = gy+52+j*46
        rr(gx+10, ty, gx+gw-10, ty+34, WHITE, col+"55", r=7)
        tc(tbl, gx+gw//2, ty+17, F_SMALL, DARK)

arrow_v(W//2, BY+BH, DY+54, PURPLE, 3)

# ════════════════════════════════════════════════════════════════════════════
# 5 — STORAGE LAYER  y=1590..1810
# ════════════════════════════════════════════════════════════════════════════
SY, SH = 1590, 234
layer_band(SY, SH, TL, TEAL, "STORAGE", TEAL)
tl("⑤ FILE STORAGE  —  XAMPP  (/Searchar/Website/uploads/)", 58, SY+14, F_LAYER, TEAL)

folders = [
    ("/uploads/user/","Profile & cover photos (jpg/png/webp)"),
    ("/uploads/volunteer/","Profile + mission proof files"),
    ("/uploads/police/","Officer profile photos"),
    ("/uploads/posts/","Post media: images & videos"),
    ("/uploads/camera/","Contributor profile photos"),
    ("/cctv_snapshots/","Live feed frames (feed_N_latest.jpg)"),
]
fw = (W-116)//len(folders) - 10
for i,(path,desc) in enumerate(folders):
    fx = 58 + i*(fw+10)
    fy = SY+54
    shadow_rect(fx, fy, fx+fw, SY+210, WHITE, TEAL, r=10)
    rr(fx, fy, fx+fw, fy+36, TEAL, TEAL, r=10)
    rr(fx, fy+22, fx+fw, fy+36, TEAL, TEAL, r=0)
    tc(path, fx+fw//2, fy+18, F_BODY, WHITE)
    for j,ln in enumerate([desc[i:i+22] for i in range(0,len(desc),22)][:3]):
        tc(ln, fx+fw//2, fy+52+j*30, F_SMALL, DARK)

arrow_v(W//2, DY+DH, SY+54, TEAL, 3)

# ════════════════════════════════════════════════════════════════════════════
# 6 — EXTERNAL SERVICES  y=1824..2200
# ════════════════════════════════════════════════════════════════════════════
EY, EH = 1824, 390
layer_band(EY, EH, AL, AMBER, "EXTERNAL", AMBER)
tl("⑥ EXTERNAL SERVICES", 58, EY+14, F_LAYER, AMBER)

ext = [
    ("🗺 Google Maps",BLUE,
     "Nearby Emergency Services",
     ["• Opened via Linking.openURL()",
      "• expo-location gets GPS coords",
      "• Search: hospital/police/fire near me",
      "• Tap incident landmark → Maps search",
      "• No API key needed (browser redirect)"]),
    ("💳 bKash / Nagad",TEAL,
     "Manual Mobile Payment Verification",
     ["• Donor sends money to receiver number",
      "• Enters Transaction ID (TxID) in app",
      "• Stored in donations table (MySQL)",
      "• Admin views donation report",
      "• No payment gateway SDK required"]),
    ("🔔 Firebase (FCM)",AMBER,
     "Push Notification Service",
     ["• FCM token saved: mobile_save_fcm_token.php",
      "• Triggers: likes, comments, broadcasts",
      "• In-app notifications via user_notifications",
      "• Unread badge on Home tab",
      "• Role-targeted notification delivery"]),
    ("📍 expo-location",GREEN,
     "Device GPS & Permissions",
     ["• requestForegroundPermissionsAsync()",
      "• getCurrentPositionAsync() → lat/lng",
      "• Used in: NearbyServicesScreen",
      "• Used in: ReportMissingScreen",
      "• Accuracy.Balanced for battery saving"]),
]
ew = (W-116)//len(ext) - 10
for i,(name,col,sub,bullets) in enumerate(ext):
    ex = 58 + i*(ew+10)
    ey = EY+54
    shadow_rect(ex, ey, ex+ew, EY+370, WHITE, col, r=12)
    rr(ex, ey, ex+ew, ey+48, col, col, r=12)
    rr(ex, ey+34, ex+ew, ey+48, col, col, r=0)
    tc(name, ex+ew//2, ey+24, F_HEAD, WHITE)
    rr(ex+10, ey+58, ex+ew-10, ey+88, col+"22", col+"66", r=7)
    tc(sub, ex+ew//2, ey+73, F_BODY, col)
    for j,b in enumerate(bullets):
        tl(b, ex+16, ey+100+j*48, F_BODY, DARK)

# ════════════════════════════════════════════════════════════════════════════
# 7 — DATA FLOW SUMMARY  y=2214..2500
# ════════════════════════════════════════════════════════════════════════════
FY = 2214
rr(0, FY, W, H, DARK, DARK, r=0)
tc("DATA  FLOW  SUMMARY", W//2, FY+36, F_LAYER, ORANGE)

flows = [
    (ORANGE, "📱 Mobile User",  "→  HTTPS + Bearer Token  →",  "mobile_*.php",  "→  MySQL  →",  "JSON Response"),
    (BLUE,   "🌐 Web User",     "→  HTTPS + Session Cookie →",  "*.php / admin_*.php", "→  MySQL  →",  "HTML / JSON"),
    (GREEN,  "📤 Post Created", "→  mobile_save_post.php  →",   "status=pending",      "→  Admin →",   "approved → Feed"),
    (RED,    "🚨 Emergency",    "→  admin_broadcast.php   →",   "broadcast_alerts",    "→  FCM   →",   "Push to all users"),
]
for i,(col,who,transport,api,db,result) in enumerate(flows):
    fy = FY+76 + i*94
    boxes = [(who,col),(transport,LINE),(api,col),(db,TEAL),(result,col)]
    bw = (W-116)//len(boxes) - 8
    for j,(txt,bc) in enumerate(boxes):
        bx = 58 + j*(bw+8)
        rr(bx, fy, bx+bw, fy+70, bc+"33", bc, r=8)
        tc(txt, bx+bw//2, fy+35, F_SMALL, WHITE if bc!=LINE else "#CFD8DC")
        if j < len(boxes)-1:
            draw.line([(bx+bw+2,fy+35),(bx+bw+8,fy+35)], fill=LINE, width=3)
            draw.polygon([(bx+bw+8,fy+28),(bx+bw+8,fy+42),(bx+bw+18,fy+35)], fill=LINE)

# ── Footer ──────────────────────────────────────────────────────────────────
rr(0,H-40,W,H, ORANGE, ORANGE, r=0)
tc("Searchar  |  System Architecture Diagram  |  Section 3.2  |  React Native + PHP + MySQL", W//2, H-20, F_SMALL, WHITE)

OUT = r"c:\xampp\htdocs\Searchar\architecture_diagram.jpg"
img.save(OUT, "JPEG", quality=96)
print(f"✅ Saved: {OUT}  ({W}x{H})")
