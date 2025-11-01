import httpStatus from "http-status";
import { User } from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Meeting } from "../models/meeting.model.js";
const login = async (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Please Provide" })
    }

    try {
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User Not Found" })
        }


        let isPasswordCorrect = await bcrypt.compare(password, user.password)

        if (isPasswordCorrect) {
            let token = jwt.sign({username},"secretKeyhere",{expiresIn:"15m"}) ;

            user.token = token;
            await user.save();
            return res.status(httpStatus.OK).json({ token: token })
        } else {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid Username or password" })
        }

    } catch (e) {
        return res.status(500).json({ message: `Something went wrong ${e}` })
    }
}
const register = async (req, res) => {
    const { name, username, password } = req.body;


    try {
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(httpStatus.FOUND).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name,
            username: username,
            password: hashedPassword
        });

        await newUser.save();

        res.status(httpStatus.CREATED).json({ message: "User Registered" })

    } catch (e) {
        res.json({ message: `Something went wrong ${e}` })
    }

}
const getUserHistory = async (req, res) => {
    const { token } = req.query;

    // Add validation
    if (!token) {
        return res.status(400).json({ 
            success: false,
            message: "Token is required" 
        });
    }

    try {
        const user = await User.findOne({ token: token });
        
        // Check if user exists
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: "User not found" 
            });
        }

        const meetings = await Meeting.find({ user_id: user.username }).sort({ date: -1 });
        
        res.json({
            success: true,
            data: meetings // Wrap in data property for consistency
        });
    } catch (e) {
        console.error('Error in getUserHistory:', e);
        res.status(500).json({ 
            success: false,
            message: "Internal server error",
            error: process.env.NODE_ENV === 'development' ? e.message : undefined
        });
    }
}
const addToHistory = async (req, res) => {
  const { token, meeting_code } = req.body;

  // Add validation
  if (!token || !meeting_code) {
    return res.status(400).json({ message: "Token and meeting code are required" });
  }

  try {
    const user = await User.findOne({ token: token });

    // Check if user exists
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if meeting already exists for this user
    const existingMeeting = await Meeting.findOne({ 
      user_id: user.username, 
      meetingCode: meeting_code 
    });

    if (existingMeeting) {
      return res.status(200).json({ message: "Meeting already in history" });
    }

    const newMeeting = new Meeting({
      user_id: user.username,
      meetingCode: meeting_code,
      createdAt: new Date() // Add timestamp
    });

    await newMeeting.save();

    res.status(201).json({ 
      message: "Added code to history",
      meeting: {
        id: newMeeting._id,
        meetingCode: newMeeting.meetingCode,
        createdAt: newMeeting.createdAt
      }
    });
  } catch (e) {
    console.error('Error in addToHistory:', e);
    res.status(500).json({ 
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? e.message : undefined
    });
  }
};
export { login, register, getUserHistory, addToHistory }