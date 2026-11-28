import React, { useState } from "react";
import {
  LayoutDashboard,
  Compass,
  Users,
  MessageCircle,
  Trophy,
  User,
  Settings,
  LogOut,
  Gamepad2,
  Search,
  Bell,
  ChevronDown,
  ArrowRight,
  UserPlus,
  MessageSquare,
  MapPin,
  Clock,
  Star,
  Shield,
  Menu,
  X,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
import "./app.css";

const gamers = [
  {
    id: 1,
    username: "ShadowX",
    name: "Alex Carter",
    avatar: "https://i.pravatar.cc/150?img=11",
    match: 96,
    bio: "Competitive FPS player looking for ranked teammates.",
    games: ["Valorant", "CS2"],
    rank: "Diamond",
    platform: "PC",
    region: "India",
    status: "Online",
  },
  {
    id: 2,
    username: "NovaPlayz",
    name: "Sarah Wilson",
    avatar: "https://i.pravatar.cc/150?img=32",
    match: 91,
    bio: "Casual + competitive gamer. Always looking for a squad.",
    games: ["Valorant", "Apex"],
    rank: "Ascendant",
    platform: "PC",
    region: "India",
    status: "Online",
  },
  {
    id: 3,
    username: "Phantom",
    name: "Daniel Lee",
    avatar: "https://i.pravatar.cc/150?img=14",
    match: 87,
    bio: "FPS enthusiast and tournament player.",
    games: ["CS2", "PUBG"],
    rank: "Faceit 8",
    platform: "PC",
    region: "Singapore",
    status: "Online",
  },
  {
    id: 4,
    username: "Raven",
    name: "Emily Stone",
    avatar: "https://i.pravatar.cc/150?img=45",
    match: 84,
    bio: "Looking for teammates for competitive matches.",
    games: ["Apex Legends"],
    rank: "Master",
    platform: "PC",
    region: "India",
    status: "Offline",
  },
  {
    id: 5,
    username: "Ghost",
    name: "Ryan Smith",
    avatar: "https://i.pravatar.cc/150?img=13",
    match: 82,
    bio: "Grinding ranked every evening. Let's squad up.",
    games: ["Valorant"],
    rank: "Immortal",
    platform: "PC",
    region: "India",
    status: "Online",
  },
  {
    id: 6,
    username: "PixelQueen",
    name: "Maya Johnson",
    avatar: "https://i.pravatar.cc/150?img=47",
    match: 79,
    bio: "Streamer and multiplayer gamer.",
    games: ["Fortnite", "GTA V"],
    rank: "Elite",
    platform: "PS5",
    region: "UK",
    status: "Online",
  },
];

const friends = [
  {
    name: "ShadowX",
    game: "Valorant",
    avatar: "https://i.pravatar.cc/100?img=11",
    status: "Online",
  },
  {
    name: "NovaPlayz",
    game: "Apex Legends",
    avatar: "https://i.pravatar.cc/100?img=32",
    status: "Online",
  },
  {
    name: "Phantom",
    game: "CS2",
    avatar: "https://i.pravatar.cc/100?img=14",
    status: "Away",
  },
  {
    name: "Raven",
    game: "Fortnite",
    avatar: "https://i.pravatar.cc/100?img=45",
    status: "Offline",
  },
];

function LoginPage({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [gamertag, setGamertag] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [favoriteGame, setFavoriteGame] = useState("Valorant");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [dbInfo, setDbInfo] = useState({ status: "checking", message: "" });

  // Check MongoDB connection health on load
  React.useEffect(() => {
    fetch("http://localhost:5000/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (data.dbStatus === "connected") {
          setDbInfo({ status: "connected", message: "MongoDB Atlas Connected" });
        } else if (data.dbStatus === "needs_password") {
          setDbInfo({ status: "needs_password", message: "MongoDB: Add DB Password in .env" });
        } else {
          setDbInfo({ status: "disconnected", message: "MongoDB Disconnected" });
        }
      })
      .catch(() => {
        setDbInfo({ status: "offline", message: "Backend API: http://localhost:5000" });
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!gamertag.trim() && !email.trim()) {
      setErrorMessage("Please enter your Gamertag or Email.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    try {
      const endpoint = isRegister
        ? "http://localhost:5000/api/auth/register"
        : "http://localhost:5000/api/auth/login";

      const payload = isRegister
        ? { gamertag: gamertag.trim(), email: email.trim(), password, favoriteGame }
        : { gamertagOrEmail: gamertag.trim() || email.trim(), password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok && !data.success) {
        setErrorMessage(data.message || "Authentication failed.");
        setIsLoading(false);
        return;
      }

      if (data.user) {
        onLogin(data.user);
      } else {
        // Fallback
        onLogin({
          name: gamertag.trim() || email.split("@")[0] || "Aashik",
          username: gamertag.trim() || "Aashik99",
          avatar: "https://i.pravatar.cc/100?img=12",
          status: "Online",
        });
      }
    } catch (err) {
      console.warn("Backend not reached, logging in with demo profile:", err);
      // Fallback for offline mode
      setTimeout(() => {
        onLogin({
          name: gamertag.trim() || email.split("@")[0] || "Aashik",
          username: gamertag.trim() || "Aashik99",
          avatar: "https://i.pravatar.cc/100?img=12",
          status: "Online",
        });
      }, 500);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLogin({
        name: "Aashik",
        username: "Aashik99",
        avatar: "https://i.pravatar.cc/100?img=12",
        status: "Online",
      });
    }, 400);
  };

  return (
    <div className="login-wrapper">
      <div className="login-glow-blob-1"></div>
      <div className="login-glow-blob-2"></div>

      <div className="login-card">
        <div className="login-brand-header">
          <div className="login-logo-box">
            <Gamepad2 size={32} />
          </div>
          <h1 className="login-title">
            Gamer<span>Connect</span>
          </h1>
          <p className="login-subtitle">
            {isRegister
              ? "Create your gamer profile & join the squad"
              : "Welcome back! Enter your battle station"}
          </p>
        </div>

        <div className="login-mode-tabs">
          <button
            type="button"
            className={`login-mode-tab ${!isRegister ? "active" : ""}`}
            onClick={() => {
              setIsRegister(false);
              setErrorMessage("");
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`login-mode-tab ${isRegister ? "active" : ""}`}
            onClick={() => {
              setIsRegister(true);
              setErrorMessage("");
            }}
          >
            Create Account
          </button>
        </div>

        {errorMessage && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              border: "1px solid rgba(239, 68, 68, 0.4)",
              color: "#f87171",
              padding: "10px 14px",
              borderRadius: "10px",
              fontSize: "13px",
              marginBottom: "16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span>⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-input-group">
            <label>{isRegister ? "Gamertag / Username" : "Gamertag or Email"}</label>
            <div className="login-input-wrapper">
              <span className="login-input-icon">
                {isRegister ? <User size={18} /> : <Mail size={18} />}
              </span>
              <input
                type="text"
                className="login-input-field"
                placeholder={isRegister ? "e.g. ShadowHunter_99" : "gamer@domain.com or Gamertag"}
                value={gamertag}
                onChange={(e) => setGamertag(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          {isRegister && (
            <div className="login-input-group">
              <label>Email Address</label>
              <div className="login-input-wrapper">
                <span className="login-input-icon">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  className="login-input-field"
                  placeholder="your.email@gaming.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          )}

          {isRegister && (
            <div className="login-input-group">
              <label>Primary Game</label>
              <div className="login-input-wrapper">
                <span className="login-input-icon">
                  <Gamepad2 size={18} />
                </span>
                <select
                  className="login-input-field"
                  value={favoriteGame}
                  onChange={(e) => setFavoriteGame(e.target.value)}
                  style={{ cursor: "pointer" }}
                >
                  <option value="Valorant">Valorant</option>
                  <option value="CS2">Counter-Strike 2</option>
                  <option value="Apex Legends">Apex Legends</option>
                  <option value="Fortnite">Fortnite</option>
                  <option value="Elden Ring">Elden Ring</option>
                  <option value="GTA V">GTA V</option>
                  <option value="Cyberpunk 2077">Cyberpunk 2077</option>
                </select>
              </div>
            </div>
          )}

          <div className="login-input-group">
            <label>Password</label>
            <div className="login-input-wrapper">
              <span className="login-input-icon">
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                className="login-input-field"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="login-extra-row">
            <label className="login-remember-wrap">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            {!isRegister && (
              <a
                href="#forgot"
                className="forgot-password-link"
                onClick={(e) => {
                  e.preventDefault();
                  alert("Password recovery link sent to your registered gamer email!");
                }}
              >
                Forgot Password?
              </a>
            )}
          </div>

          <button type="submit" className="login-submit-btn" disabled={isLoading}>
            {isLoading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>{isRegister ? "Create Account & Enter" : "Sign In To Dashboard"}</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>

          <div className="demo-login-box">
            <button
              type="button"
              className="demo-login-btn"
              onClick={handleDemoLogin}
              disabled={isLoading}
            >
              <Sparkles size={16} />
              <span>1-Click Demo Login (as Aashik)</span>
            </button>
          </div>

          <div className="login-divider">
            <span>Or Connect With</span>
          </div>

          <div className="social-platforms-row">
            <button
              type="button"
              className="social-auth-btn"
              onClick={() => handleDemoLogin()}
              title="Sign in with Discord"
            >
              <span>🎮 Discord</span>
            </button>
            <button
              type="button"
              className="social-auth-btn"
              onClick={() => handleDemoLogin()}
              title="Sign in with Steam"
            >
              <span>🕹️ Steam</span>
            </button>
            <button
              type="button"
              className="social-auth-btn"
              onClick={() => handleDemoLogin()}
              title="Sign in with Twitch"
            >
              <span>📺 Twitch</span>
            </button>
          </div>
        </form>

        <div className="login-footer-info" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <div className="live-users-pill">
              <span className="live-pulse-dot"></span>
              <span>24,850 Gamers Online</span>
            </div>

            {dbInfo.message && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  background:
                    dbInfo.status === "connected"
                      ? "rgba(34, 197, 94, 0.12)"
                      : "rgba(234, 179, 8, 0.12)",
                  border: `1px solid ${
                    dbInfo.status === "connected"
                      ? "rgba(34, 197, 94, 0.35)"
                      : "rgba(234, 179, 8, 0.35)"
                  }`,
                  color: dbInfo.status === "connected" ? "#22c55e" : "#eab308",
                  padding: "3px 10px",
                  borderRadius: "20px",
                  fontSize: "11px",
                  fontWeight: "600",
                }}
              >
                <span>{dbInfo.status === "connected" ? "🟢" : "⚡"}</span>
                <span>{dbInfo.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState({
    name: "Aashik",
    username: "Aashik99",
    avatar: "https://i.pravatar.cc/100?img=12",
    status: "Online",
  });
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [connected, setConnected] = useState([]);
  const [notifications, setNotifications] = useState(false);

  const menuItems = [
    {
      name: "Dashboard",
      icon: <LayoutDashboard size={19} />,
    },
    {
      name: "Discover Gamers",
      icon: <Compass size={19} />,
    },
    {
      name: "Friends",
      icon: <Users size={19} />,
    },
    {
      name: "Messages",
      icon: <MessageCircle size={19} />,
    },
    {
      name: "Leaderboard",
      icon: <Trophy size={19} />,
    },
    {
      name: "Profile",
      icon: <User size={19} />,
    },
  ];

  const filteredGamers = gamers.filter((gamer) => {
    const value = search.toLowerCase();

    return (
      gamer.username.toLowerCase().includes(value) ||
      gamer.name.toLowerCase().includes(value) ||
      gamer.games.join(" ").toLowerCase().includes(value) ||
      gamer.rank.toLowerCase().includes(value)
    );
  });

  const connectUser = (id) => {
    if (connected.includes(id)) {
      setConnected(connected.filter((item) => item !== id));
    } else {
      setConnected([...connected, id]);
    }
  };

  const renderDashboard = () => {
    return (
      <>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">WELCOME BACK 👋</div>

            <h1>
              Ready to find your <span>squad?</span>
            </h1>

            <p>
              Connect with gamers who match your playstyle,
              skill level and favorite games.
            </p>

            <button
              className="primary-btn"
              onClick={() => setActivePage("Discover Gamers")}
            >
              Find Gamers
              <ArrowRight size={17} />
            </button>
          </div>

          <div className="hero-controller">
            <Gamepad2 size={120} strokeWidth={1} />
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <Users />
            </div>

            <div>
              <small>Connections</small>
              <h2>128</h2>
              <span className="growth">+12 this week</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <MessageCircle />
            </div>

            <div>
              <small>Messages</small>
              <h2>24</h2>
              <span className="growth">8 unread</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <Gamepad2 />
            </div>

            <div>
              <small>Gaming Sessions</small>
              <h2>18</h2>
              <span className="growth">+4 this month</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Trophy />
            </div>

            <div>
              <small>Reputation</small>
              <h2>2,450</h2>
              <span className="growth">Top 8%</span>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <h2>Recommended Gamers</h2>
              <p>
                Players selected based on your gaming preferences.
              </p>
            </div>

            <button
              className="view-btn"
              onClick={() => setActivePage("Discover Gamers")}
            >
              View all
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="gamer-grid">
            {gamers.slice(0, 3).map((gamer) => (
              <GamerCard
                key={gamer.id}
                gamer={gamer}
                connected={connected}
                connectUser={connectUser}
              />
            ))}
          </div>
        </section>

        <section className="bottom-grid">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Upcoming Gaming Session</h2>
                <p>Your next scheduled session</p>
              </div>

              <Gamepad2 size={22} />
            </div>

            <div className="session">
              <div className="session-game">
                <Gamepad2 size={28} />
              </div>

              <div className="session-info">
                <h3>Valorant Ranked Night</h3>
                <p>Diamond+ • Competitive</p>

                <div className="session-meta">
                  <span>
                    <Clock size={13} />
                    Today, 9:00 PM
                  </span>

                  <span>
                    <Users size={13} />
                    4/5 Players
                  </span>
                </div>
              </div>

              <button className="primary-btn small">
                Join
              </button>
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Your Friends</h2>
                <p>Recently active players</p>
              </div>

              <button
                className="view-btn"
                onClick={() => setActivePage("Friends")}
              >
                View all
              </button>
            </div>

            <div className="friend-list">
              {friends.slice(0, 3).map((friend) => (
                <div className="friend" key={friend.name}>
                  <div className="friend-avatar">
                    <img src={friend.avatar} />

                    <span
                      className={
                        friend.status === "Online"
                          ? "online"
                          : friend.status === "Away"
                            ? "away"
                            : "offline"
                      }
                    ></span>
                  </div>

                  <div>
                    <strong>{friend.name}</strong>
                    <small>{friend.game}</small>
                  </div>

                  <button>
                    <MessageSquare size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </>
    );
  };

  const renderDiscover = () => {
    return (
      <>
        <PageHeader
          title="Find Your Gamers"
          subtitle="Discover players who match your gaming style."
          eyebrow="DISCOVER"
        />

        <div className="filter-bar">
          <div className="filter-search">
            <Search size={17} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gamers or games..."
            />
          </div>

          <select>
            <option>All Games</option>
            <option>Valorant</option>
            <option>CS2</option>
            <option>Apex Legends</option>
            <option>Fortnite</option>
          </select>

          <select>
            <option>Any Rank</option>
            <option>Gold</option>
            <option>Platinum</option>
            <option>Diamond</option>
            <option>Immortal</option>
          </select>

          <select>
            <option>Any Platform</option>
            <option>PC</option>
            <option>PlayStation</option>
            <option>Xbox</option>
            <option>Mobile</option>
          </select>
        </div>

        <div className="results-info">
          <span>
            <strong>{filteredGamers.length}</strong> gamers found
          </span>

          <span className="match-label">
            Best Match
          </span>
        </div>

        <div className="gamer-grid discover-grid">
          {filteredGamers.map((gamer) => (
            <GamerCard
              key={gamer.id}
              gamer={gamer}
              connected={connected}
              connectUser={connectUser}
            />
          ))}
        </div>
      </>
    );
  };

  const renderFriends = () => {
    return (
      <>
        <PageHeader
          title="Your Friends"
          subtitle="Manage your gaming connections."
          eyebrow="COMMUNITY"
        />

        <div className="friends-tabs">
          <button className="tab active">All Friends 128</button>
          <button className="tab">Online 12</button>
          <button className="tab">Requests 4</button>
        </div>

        <div className="friends-page-grid">
          {friends.map((friend) => (
            <div className="friend-card" key={friend.name}>
              <div className="large-avatar">
                <img src={friend.avatar} />

                <span
                  className={
                    friend.status === "Online"
                      ? "online"
                      : friend.status === "Away"
                        ? "away"
                        : "offline"
                  }
                ></span>
              </div>

              <h3>{friend.name}</h3>

              <p>{friend.game}</p>

              <span className="friend-status">
                {friend.status}
              </span>

              <div className="friend-buttons">
                <button className="secondary-btn">
                  <MessageSquare size={15} />
                  Message
                </button>

                <button className="primary-btn">
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderMessages = () => {
    return (
      <>
        <PageHeader
          title="Messages"
          subtitle="Chat with your gaming friends."
          eyebrow="MESSAGES"
        />

        <div className="chat-container">
          <div className="chat-users">
            <div className="chat-search">
              <Search size={16} />
              <input placeholder="Search conversations..." />
            </div>

            {friends.map((friend, index) => (
              <div
                className={`chat-user ${index === 0 ? "selected" : ""
                  }`}
                key={friend.name}
              >
                <img src={friend.avatar} />

                <div>
                  <strong>{friend.name}</strong>
                  <small>
                    {index === 0
                      ? "Let's play ranked tonight?"
                      : "Last message..."}
                  </small>
                </div>

                {index === 0 && <span className="unread">2</span>}
              </div>
            ))}
          </div>

          <div className="chat-main">
            <div className="chat-header">
              <img src={friends[0].avatar} />

              <div>
                <strong>{friends[0].name}</strong>
                <small>Online • Valorant</small>
              </div>
            </div>

            <div className="messages">
              <div className="message received">
                Hey! Are you playing ranked tonight?
                <small>8:41 PM</small>
              </div>

              <div className="message sent">
                Yeah! I'm free after 9.
                <small>8:43 PM</small>
              </div>

              <div className="message received">
                Perfect. Let's get a full squad.
                <small>8:44 PM</small>
              </div>

              <div className="message sent">
                Sounds good 🎮🔥
                <small>8:45 PM</small>
              </div>
            </div>

            <div className="message-input">
              <input placeholder="Type a message..." />
              <button className="primary-btn">
                Send
              </button>
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderLeaderboard = () => {
    const players = [
      ["CyberWolf", "12,890", "Immortal", 1],
      ["ShadowX", "11,420", "Diamond", 2],
      ["NovaPlayz", "10,850", "Ascendant", 3],
      ["Phantom", "9,740", "Faceit 8", 4],
      ["Raven", "9,120", "Master", 5],
    ];

    return (
      <>
        <PageHeader
          title="Leaderboard"
          subtitle="See who's dominating the community."
          eyebrow="COMPETITION"
        />

        <div className="leaderboard">
          {players.map((player) => (
            <div className="leader-row" key={player[0]}>
              <div className="leader-rank">
                #{player[3]}
              </div>

              <div className="leader-avatar">
                <img
                  src={`https://i.pravatar.cc/100?img=${player[3] + 5
                    }`}
                />
              </div>

              <div className="leader-player">
                <strong>{player[0]}</strong>
                <small>{player[2]}</small>
              </div>

              <div className="leader-score">
                <Star size={15} />
                {player[1]} XP
              </div>

              <button className="secondary-btn">
                View
              </button>
            </div>
          ))}
        </div>
      </>
    );
  };

  const renderProfile = () => {
    return (
      <>
        <PageHeader
          title="My Profile"
          subtitle="Manage your gamer identity."
          eyebrow="PROFILE"
        />

        <div className="profile-card">
          <div className="profile-cover"></div>

          <div className="profile-content">
            <div className="profile-avatar">
              <img src="https://i.pravatar.cc/200?img=12" />
              <span></span>
            </div>

            <div className="profile-details">
              <h1>Aashik</h1>

              <p className="username">
                @aashik • Online
              </p>

              <p>
                Full-stack developer and competitive gamer.
                Looking for teammates and new gaming communities.
              </p>

              <div className="profile-tags">
                <span>🎮 Valorant</span>
                <span>⚔️ Diamond</span>
                <span>💻 PC</span>
                <span>📍 India</span>
              </div>
            </div>

            <button className="primary-btn">
              Edit Profile
            </button>
          </div>

          <div className="profile-stats">
            <div>
              <strong>128</strong>
              <span>Friends</span>
            </div>

            <div>
              <strong>2.4K</strong>
              <span>Reputation</span>
            </div>

            <div>
              <strong>18</strong>
              <span>Sessions</span>
            </div>

            <div>
              <strong>6</strong>
              <span>Games</span>
            </div>
          </div>
        </div>

        <div className="profile-panels">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Favorite Games</h2>
                <p>Games you play the most</p>
              </div>
            </div>

            <div className="games-list">
              <GameRow
                game="Valorant"
                rank="Diamond"
                icon="🎯"
              />

              <GameRow
                game="Counter-Strike 2"
                rank="Faceit 8"
                icon="🔫"
              />

              <GameRow
                game="Apex Legends"
                rank="Master"
                icon="⚡"
              />
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <h2>Gaming Preferences</h2>
                <p>Your preferred playstyle</p>
              </div>
            </div>

            <div className="preferences">
              <Preference
                icon={<Shield size={18} />}
                title="Playstyle"
                value="Competitive"
              />

              <Preference
                icon={<Users size={18} />}
                title="Team Size"
                value="Duo / Squad"
              />

              <Preference
                icon={<Clock size={18} />}
                title="Available"
                value="8 PM - 12 AM"
              />

              <Preference
                icon={<MapPin size={18} />}
                title="Region"
                value="India"
              />
            </div>
          </div>
        </div>
      </>
    );
  };

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return renderDashboard();

      case "Discover Gamers":
        return renderDiscover();

      case "Friends":
        return renderFriends();

      case "Messages":
        return renderMessages();

      case "Leaderboard":
        return renderLeaderboard();

      case "Profile":
        return renderProfile();

      default:
        return renderDashboard();
    }
  };

  if (!isAuthenticated) {
    return (
      <LoginPage
        onLogin={(userData) => {
          if (userData) setCurrentUser(userData);
          setIsAuthenticated(true);
        }}
      />
    );
  }

  return (
    <div className="app">

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        ></div>
      )}

      <aside
        className={`sidebar ${mobileMenu ? "mobile-open" : ""
          }`}
      >
        <div className="logo">
          <div className="logo-icon">
            <Gamepad2 size={23} />
          </div>

          <span>
            Gamer<span>Connect</span>
          </span>

          <button
            className="close-mobile"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="menu-title">
          MAIN MENU
        </div>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? "active" : ""
                }`}
              onClick={() => {
                setActivePage(item.name);
                setMobileMenu(false);
              }}
            >
              {item.icon}
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <button className="nav-item" onClick={() => setActivePage("Profile")}>
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button
            className="logout"
            onClick={() => {
              setIsAuthenticated(false);
              setActivePage("Dashboard");
            }}
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>

        </div>
      </aside>

      <main className="main">

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={22} />
          </button>

          <div className="search-box">
            <Search size={18} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gamers, games..."
            />
          </div>

          <div className="topbar-right">

            <button
              className="notification"
              onClick={() =>
                setNotifications(!notifications)
              }
            >
              <Bell size={20} />
              <span></span>
            </button>

            {notifications && (
              <div className="notification-box">
                <strong>Notifications</strong>

                <p>🎮 ShadowX sent you a friend request.</p>

                <p>🏆 You reached Diamond rank!</p>
              </div>
            )}

            <div
              className="user-mini"
              onClick={() => setActivePage("Profile")}
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
              />

              <div>
                <strong>{currentUser.name}</strong>
                <small>{currentUser.status}</small>
              </div>

              <ChevronDown size={16} />
            </div>

          </div>

        </header>

        <div className="content">
          {renderPage()}
        </div>

      </main>

    </div>
  );
}

function GamerCard({
  gamer,
  connected,
  connectUser,
}) {
  const isConnected = connected.includes(gamer.id);

  return (
    <div className="gamer-card">

      <div className="gamer-header">

        <div className="avatar-wrapper">

          <img
            src={gamer.avatar}
            alt={gamer.username}
          />

          <span
            className={
              gamer.status === "Online"
                ? "online-dot"
                : "offline-dot"
            }
          ></span>

        </div>

        <div className="match">
          {gamer.match}% Match
        </div>

      </div>

      <h3>{gamer.username}</h3>

      <p className="gamer-name">
        {gamer.name}
      </p>

      <p className="gamer-bio">
        {gamer.bio}
      </p>

      <div className="game-tags">
        {gamer.games.map((game) => (
          <span key={game}>{game}</span>
        ))}
      </div>

      <div className="gamer-info">

        <span>
          🎯 {gamer.rank}
        </span>

        <span>
          🎮 {gamer.platform}
        </span>

        <span>
          📍 {gamer.region}
        </span>

      </div>

      <div className="gamer-actions">

        <button className="secondary-btn">
          <MessageSquare size={15} />
          Message
        </button>

        <button
          className={`primary-btn ${isConnected ? "connected" : ""
            }`}
          onClick={() => connectUser(gamer.id)}
        >
          {isConnected ? (
            <>
              ✓ Connected
            </>
          ) : (
            <>
              <UserPlus size={15} />
              Connect
            </>
          )}
        </button>

      </div>

    </div>
  );
}

function PageHeader({
  eyebrow,
  title,
  subtitle,
}) {
  return (
    <div className="page-header">

      <div>
        <div className="eyebrow">
          {eyebrow}
        </div>

        <h1>{title}</h1>

        <p>{subtitle}</p>
      </div>

    </div>
  );
}

function GameRow({
  game,
  rank,
  icon,
}) {
  return (
    <div className="game-row">

      <div className="game-icon">
        {icon}
      </div>

      <div>
        <strong>{game}</strong>
        <small>{rank}</small>
      </div>

      <span>Played regularly</span>

    </div>
  );
}

function Preference({
  icon,
  title,
  value,
}) {
  return (
    <div className="preference">

      <div className="preference-icon">
        {icon}
      </div>

      <div>
        <small>{title}</small>
        <strong>{value}</strong>
      </div>

    </div>
  );
}

export default App;