import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient, ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://aashikuntitled7_db_user:<db_password>@cluster0.rszq5dj.mongodb.net/gaming_dashboard?retryWrites=true&w=majority&appName=Cluster0';

app.use(cors());
app.use(express.json());

let db = null;
let client = null;
let dbStatus = 'connecting';
let dbErrorMsg = '';

// Connect to MongoDB Atlas
async function connectDB() {
  if (MONGODB_URI.includes('<db_password>')) {
    dbStatus = 'needs_password';
    dbErrorMsg = 'Please replace <db_password> with your actual MongoDB password in the .env file.';
    console.log('\x1b[33m%s\x1b[0m', '⚠️  MongoDB URI contains placeholder <db_password>.');
    console.log('\x1b[36m%s\x1b[0m', '👉 Please open the .env file in the root folder and replace <db_password> with your real MongoDB Atlas password.\n');
    return;
  }

  try {
    client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    await client.connect();
    db = client.db('gaming_dashboard');
    dbStatus = 'connected';
    dbErrorMsg = '';
    console.log('\x1b[32m%s\x1b[0m', '✅ Successfully connected to MongoDB Atlas (gaming_dashboard database)!');

    // Create index on users collection
    await db.collection('users').createIndex({ username: 1 }, { unique: true });
    await db.collection('users').createIndex({ email: 1 });
    
    // Seed default gamer profiles if collection is empty
    const gamersCount = await db.collection('gamers').countDocuments();
    if (gamersCount === 0) {
      await seedGamers();
    }
  } catch (err) {
    dbStatus = 'disconnected';
    dbErrorMsg = err.message;
    console.error('\x1b[31m%s\x1b[0m', '❌ MongoDB Connection Error:', err.message);
  }
}

// Seed default gamers data
async function seedGamers() {
  const defaultGamers = [
    {
      username: 'ShadowX',
      name: 'Alex Carter',
      avatar: 'https://i.pravatar.cc/150?img=11',
      match: 96,
      bio: 'Competitive FPS player looking for ranked teammates.',
      games: ['Valorant', 'CS2'],
      rank: 'Diamond',
      platform: 'PC',
      region: 'India',
      status: 'Online',
    },
    {
      username: 'NovaPlayz',
      name: 'Sarah Wilson',
      avatar: 'https://i.pravatar.cc/150?img=32',
      match: 91,
      bio: 'Casual + competitive gamer. Always looking for a squad.',
      games: ['Valorant', 'Apex'],
      rank: 'Ascendant',
      platform: 'PC',
      region: 'India',
      status: 'Online',
    },
    {
      username: 'Phantom',
      name: 'Daniel Lee',
      avatar: 'https://i.pravatar.cc/150?img=14',
      match: 87,
      bio: 'FPS enthusiast and tournament player.',
      games: ['CS2', 'Rainbow Six'],
      rank: 'Platinum',
      platform: 'PC',
      region: 'Global',
      status: 'In Game',
    },
    {
      username: 'Valkyrie',
      name: 'Emma Watson',
      avatar: 'https://i.pravatar.cc/150?img=47',
      match: 84,
      bio: 'Battle royale streamer. Grinding to Predator rank.',
      games: ['Apex Legends', 'Fortnite'],
      rank: 'Master',
      platform: 'PC',
      region: 'India',
      status: 'Online',
    }
  ];

  await db.collection('gamers').insertMany(defaultGamers);
  console.log('🎮 Seeded initial gamer profiles to MongoDB');
}

// API Routes

// Health & DB Connection Status check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    dbStatus,
    dbErrorMsg,
    cluster: 'cluster0.rszq5dj.mongodb.net',
    database: 'gaming_dashboard'
  });
});

// Register new gamer
app.post('/api/auth/register', async (req, res) => {
  try {
    const { gamertag, email, password, favoriteGame } = req.body;

    if (!gamertag || !password) {
      return res.status(400).json({ success: false, message: 'Gamertag and password are required.' });
    }

    if (dbStatus !== 'connected') {
      // Fallback demo response if DB is not connected yet
      return res.json({
        success: true,
        user: {
          name: gamertag,
          username: gamertag,
          email: email || `${gamertag.toLowerCase()}@gamerconnect.io`,
          favoriteGame: favoriteGame || 'Valorant',
          avatar: `https://i.pravatar.cc/150?u=${gamertag}`,
          status: 'Online',
          isDemo: true,
        },
        message: 'Account created (Demo mode - please configure DB password for full persistence).'
      });
    }

    // Check if username already exists in MongoDB
    const existingUser = await db.collection('users').findOne({
      $or: [
        { username: { $regex: new RegExp(`^${gamertag}$`, 'i') } },
        ...(email ? [{ email: email.toLowerCase() }] : [])
      ]
    });

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'A gamer with this Gamertag or Email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      name: gamertag,
      username: gamertag,
      email: email ? email.toLowerCase() : '',
      password: hashedPassword,
      favoriteGame: favoriteGame || 'Valorant',
      avatar: `https://i.pravatar.cc/150?u=${gamertag}`,
      status: 'Online',
      rank: 'Gold',
      region: 'India',
      createdAt: new Date()
    };

    const result = await db.collection('users').insertOne(newUser);

    res.status(201).json({
      success: true,
      user: {
        id: result.insertedId,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        favoriteGame: newUser.favoriteGame,
        avatar: newUser.avatar,
        status: newUser.status
      },
      message: 'Account created and saved to MongoDB!'
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ success: false, message: 'Failed to register gamer.', error: err.message });
  }
});

// Login gamer
app.post('/api/auth/login', async (req, res) => {
  try {
    const { gamertagOrEmail, password } = req.body;

    if (!gamertagOrEmail || !password) {
      return res.status(400).json({ success: false, message: 'Gamertag/Email and password are required.' });
    }

    if (dbStatus !== 'connected') {
      // Offline fallback login for demo
      return res.json({
        success: true,
        user: {
          name: gamertagOrEmail.includes('@') ? gamertagOrEmail.split('@')[0] : gamertagOrEmail,
          username: gamertagOrEmail,
          avatar: 'https://i.pravatar.cc/100?img=12',
          status: 'Online',
          isDemo: true
        },
        message: 'Logged in (Demo mode - MongoDB connection pending password in .env).'
      });
    }

    // Find user in MongoDB
    const user = await db.collection('users').findOne({
      $or: [
        { username: { $regex: new RegExp(`^${gamertagOrEmail}$`, 'i') } },
        { email: gamertagOrEmail.toLowerCase() }
      ]
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid Gamertag/Email or password.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid Gamertag/Email or password.' });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        favoriteGame: user.favoriteGame,
        avatar: user.avatar,
        status: user.status || 'Online'
      },
      message: 'Successfully authenticated with MongoDB!'
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed.', error: err.message });
  }
});

// Get gamers list from MongoDB
app.get('/api/gamers', async (req, res) => {
  try {
    if (dbStatus !== 'connected') {
      return res.json({ success: true, gamers: [] });
    }
    const gamersList = await db.collection('gamers').find().toArray();
    res.json({ success: true, gamers: gamersList });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Start Server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 GamerConnect Backend API listening on http://localhost:${PORT}`);
  });
});
