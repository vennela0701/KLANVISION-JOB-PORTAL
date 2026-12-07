import {Router} from 'express';
 import bcrypt from 'bcryptjs'; 
 import jwt from 'jsonwebtoken';
  import User from '../models/User.js';
  import{protect} from '../middleware/auth.js';
const r=Router();
r.post('/register',async(req,res)=>{try{
    const safeRole = req.body.role === "company"?"company":"candidate";
    const {
  name,
  email,
  password,
  role,
  companyName,
  location,
  industry,
  phone,
  skills,
  education,
  experience
} = req.body;
    if(!name||!email||!password||password.length<8)return res.status(400).json({message:'Name, valid email and password (8+ characters) are required'});if(await User.findOne({email}))return res.status(409).json({message:'Email already registered'});
if (
  role === "company" &&
  (!companyName || !location || !industry)
) {
  return res.status(400).json({
    message: "Company name, location and industry are required",
  });
}

const user = await User.create({
  name,
  email,
  password: await bcrypt.hash(password, 12),
  role: safeRole,
  companyName: safeRole === "company" ? companyName : undefined,
  location: safeRole === "company" ? location : undefined,
  industry: safeRole === "company" ? industry : undefined,
  phone: safeRole === "candidate" ? phone : undefined,
skills: safeRole === "candidate"
  ? (Array.isArray(skills)
      ? skills
      : String(skills || "").split(",").map(s => s.trim()).filter(Boolean))
  : [],
education: safeRole === "candidate" ? education : undefined,
experience: safeRole === "candidate" ? experience : undefined,
});
const token=jwt.sign({id:user._id,role:user.role,name:user.name},process.env.JWT_SECRET,{expiresIn:'7d'});res.status(201).json({token,
    user: {
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  companyName: user.companyName,
  location: user.location,
  industry: user.industry,
  phone: user.phone,
  skills: user.skills,
  education: user.education,
  experience:user.experience
}
});}
catch(e) {
  console.error("Registration Error:", e);
  res.status(500).json({
    message: "Registration failed",
    error: e.message
  });
}
});
r.post('/login',async(req,res)=>{try{
    
    const user=await User.findOne({email:String(req.body.email||'').toLowerCase()});if(!user||!await bcrypt.compare(req.body.password||'',user.password))return res.status(401).json({message:'Invalid email or password'});const token=jwt.sign({id:user._id,role:user.role,name:user.name},process.env.JWT_SECRET,{expiresIn:'7d'});res.json({token,user: {
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  companyName: user.companyName,
  location: user.location,
  industry: user.industry,
  phone: user.phone,
  skills: user.skills,
  education: user.education,
  experience:user.experience
}});}catch(e)
{res.status(500).json({message:'Login failed'});}});
// Get company profile
r.get("/company-profile", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Only companies can access this profile",
      });
    }

    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    res.json({
      name: user.name,
      email: user.email,
      companyName: user.companyName,
      location: user.location,
      industry: user.industry,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch company profile",
    });
  }
});
// Update company profile
r.put("/company-profile", protect, async (req, res) => {
  try {
    if (req.user.role !== "company") {
      return res.status(403).json({
        message: "Only companies can update this profile",
      });
    }

    const { name, companyName, location, industry } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, companyName, location, industry },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Company not found",
      });
    }

    res.json({
      message: "Company profile updated successfully",
      profile: {
        name: user.name,
        email: user.email,
        companyName: user.companyName,
        location: user.location,
        industry: user.industry,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update company profile",
    });
  }
});
 export default r;
