import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import User from '../models/user.model'
import {inngest} from '../inngest/client'
import { use } from "react"
import { err } from "inngest/types"

export const signup = async (req ,res)=>{
    const {email,password, skills=[]}= req.body
    try {
       const hashed= bcrypt.hash(password,10)
       const user= await User.create({email, password:hashed, skills})

       await inngest.send({
        name:"user/signup",
        data:{
            email
        }
       });
      const token= jwt.sign(
        {id: user._id, role :user.role
       },
       process.env.JWT_SECRET )

       res.json({user, token})
    } catch (error) {
        res.status(500).json({error:"Signup failed", details: error.message});
    }
 
}

export const login = async(req,res)=>{

    const{email ,password}= req.body
    try {
        const user= User.find({email})
        if(!user){
        return res.status(401).json({error:"user not found"})
        }
        const isMatch= await bcrypt.compare(password,user.password)
        if(!isMatch) { return res.status(401).json({error:"Invalid credentials"})
        }
    const token= jwt.sign({
        id:user._id, role:user.role
    },
    process.env.JWT_SECRET

)

        res.json({user, token})
    } catch (error) {
        res.status(500).json({error:"Login failed", details: error.message});   
    }
}

export const logout = async(req,res)=>{
   try {
    const token=req.headers.authorization.split(" ")[1]
    if(!token){
        return res.status(401).json({error:"Unauthorized"})
    }
    jwt.verify(token ,process.env.JWT_SECRET,(err,decoded)=>{
        if(err) return res.status(401).json({error:"Unauthozied"})
    })
res.json({message:"Logout successfull"})
   } catch (error) {
    res.status(500).json({error:"Logout failed", details: error.message});   
   }
}

export const updateUser= async(req,res)=>{
    const{skills=[],role, email}=req.body 
    try {
        if(req.user?.role!=="admin"){
            return res.status(403).json({error:"Forbidden"})
        }
        const user = await User.findOne({email})
        if(!user){
            return res.status(401).json({error:"User not found"})
        }
        await user.updateOne(
            {email},
            {skills: skills.length? skills : user.skills, role}

        )
        return res.json({message:"User update successfully"})
    } catch (error) {
        res.status(500).json({error:"update failed", details: error.message});   
    } 
}

export const getUsers= async(req,res)=>{
    try {
        if(req.user.role!=="admin"){
            return res.status(403).json({error:"Forbidden"})
        }
        const user = await User.find().select("-password");
        return res.json({user})
    } catch (error) {
      res.status(500).json({error:"get user failed", details: error.message});
    }
}