import jwt from 'jsonwebtoken'
const secret = process.env.SECRET

export const setUser = (user) => {
    const payload = {
        "name": user.name,
        "email": user.email,
        "_id": user._id
    }

    const token = jwt.sign(payload, secret)

    return token
}

export const VerifyUserAuth = (req, res, next) => {
    const token = req.cookies?.uid

   try {
    
     if(!token) {
        return res.json({ success: false, message: "Login First" })
    }

    const isVerify = jwt.verify(token, secret)

    if(isVerify) {
        next()
    } else {
        res.json({ success: false, message: "You are not Authenticated" })
    }

   } catch (error) {
    console.log(error)
    res.json({ success: false, message: "Internal Server Error" })
   }


}