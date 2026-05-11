import { NextFunction, Request, Response } from "express";
import { IUser }  from "../server"
import User from "../server"


type Empty = Record<string, never>;

interface SignupBody {
  username: string;
  password: string;
  displayName?: string;
}

interface LoginBody {
  username: string;
  password: string;
}

interface ProfileBody {
  username?: string;
  displayName?: string;
  password?: string;
}

export type AuthedRequest = Request & {
  user?: any;
};

function cleanUser(user: any) {
  return {
    username: user.username,
    displayName: user.displayName,
    coins: user.coins,
    total_played: user.total_played,
  };
}

export async function authRequired(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.header("x-auth-token");

    if (!token) {
      res.status(401).json({ message: "Missing auth token" });
      return;
    }

    // For this assignment, the user name acts as a simple token.
    const user = await User.findOne({username: token});

    if (!user) {
      res.status(401).json({ message: "Invalid auth token" });
      return;
    }

    req.user = user;
    next();
  } catch (err: unknown) {
    res.status(500).json({ message: "Authentication failed" });
  }
}

export async function signup(
  req: Request<Empty, Empty, SignupBody>,
  res: Response
): Promise<void> {
  try {
    const { username, password, displayName } = req.body;

    if (!username || !password) {
      res.status(400).json({ message: "Username pwd fields are required" });
      return;
    }

    if (username.length < 2 || username.length > 20) {
      res.status(400).json({ message: "Username must be 2-20 characters" });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ message: "Password must be at least 6 characters" });
      return;
    }

    const existing = await User.findOne({ username });

    if (existing) {
      res.status(409).json({ message: "Username is already taken" });
      return;
    }

    const user: any = ({
      username,
      password,
      displayName,
      coins: 0,
      total_played: 0,
    });

    await User.insertOne({
      username,
      password,
      displayName,
      coins: 0,
      total_played: 0,
    });


    res.status(201).json({
      message: "Signup successful",
      token: user.username,
      user: cleanUser(user),
    });
  } catch (err: unknown) {
    res.status(500).json({ message: "Signup failed" });
  }
}

export async function login(
  req: Request<Empty, Empty, LoginBody>,
  res: Response
): Promise<void> {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }

    const user = await User.findOne({ username });

    if (!user || user.password !== password) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }

    res.json({
      message: "Login successful",
      token: user.username,
      user: cleanUser(user),
    });
  } catch (err: unknown) {
    res.status(500).json({ message: "Login failed" });
  }
}

export async function me(req: AuthedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: "Not logged in" });
    return;
  }

  res.json({ user: cleanUser(req.user) });
}

export async function updateProfile(
  req: AuthedRequest & Request<Empty, Empty, ProfileBody>,
  res: Response
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Not logged in" });
      return;
    }

    const { username, displayName, password } = req.body;

    if (username && username !== req.user.username) {
      const existing = await User.findOne({ username });

      if (existing) {
        res.status(409).json({ message: "Username is already taken" });
        return;
      }

      req.user.username = username;
    }

    if (displayName) {
      req.user.displayName = displayName;
    }

    if (password && password.trim().length > 0) {
      if (password.length < 6) {
        res.status(400).json({ message: "Password must be at least 6 characters" });
        return;
      }

      req.user.password = password;
    }

    // await req.user.save();

    await User.updateOne(
      {username: req.user.username},
      {$set: {
        password: req.user.password,
        username: username
      }}
    )

    res.json({
      message: "Profile updated",
      user: cleanUser(req.user),
    });
  } catch (err: unknown) {
    res.status(500).json({ message: "Profile update failed" });
  }
}