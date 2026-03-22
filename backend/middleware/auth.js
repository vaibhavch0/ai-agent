import { JsonWebTokenError } from "jsonwebtoken";
import jwt from  "jsonwebtoken";

export const authenticate = (req,res, next)=>{
    const token = req.headers.authorization?.split(" ")[1]
    try {
        if(!token) return res.status(401).json({error:"Access denied no token provided"})
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) return res.status(401).json({error:"Invalid token"})
            req.user = decoded
            next()
        })
    } catch (error) {
         res.status(401).json({error:"Access denied no token provided"})
    }
}
 