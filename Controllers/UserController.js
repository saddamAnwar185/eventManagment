import { Cloudnary } from "../lib/Cloudnary.js"
import { setUser } from "../Middlewares/Auth.js"
import { Users } from "../Model/UserModel.js"
import bcrypt from 'bcrypt'

export const handleUserSignup = async(req, res) => {
    const { name, email, password } = req.body
    const file = req.files?.file

    try {
        
        if(!name || !email || !password || !file) {
            return res.status(404).json({ success: false, message: "All fields and Image is required" })
        }

        const existingUser = await Users.findOne({ email })

        if(existingUser) {
            return res.status(404).json({ success: false, message: "Email Already Exist" })
        }

        const results = await Cloudnary.uploader.upload(file.tempFilePath, {
            folder: 'Event Users'
        })

        const hashPassword = await bcrypt.hash(password, 10)

        if(results && hashPassword) {

            const newUser = new Users({
                name,
                email,
                password: hashPassword,
                profilePic: {
                    secure_url: results.secure_url,
                    public_id: results.public_id
                }
            })

            await newUser.save()

            if(newUser){
                
                const token = setUser(newUser)
                res.cookie("uid", token)

                return res.json({ success: true, message: "SignUp successfully", user: newUser })
            }

        }

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Internal Server Error" })
    }

}

export const handleLogin = async(req, res) => {
    const {email, password} = req.body

    try {
        
        const user = await Users.findOne({ email })

        if(!user) {
            return res.json({ success: false, message: "You Don't have Account" })
        }

        const planePassword = await bcrypt.compare(password, user.password)

        if(!planePassword) {
            return res.json({ success: false, message: "Wrong Password" })
        }

        const token = setUser(user)
        res.cookie("uid", token)

        res.json({ success: true, message: "Login Successfully", user })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Internal Server Error" })
        
    }
}

export const handleLogout = async(req, res) => {
    try {
        const results = await res.clearCookie('uid')
        if(results) {
            return res.json({ success: true, message: "Logout Successfully" })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: "Internal Server Error" })
    }
}

export const handleIsVerify = async (req, res) => {
    try {
        res.status(200).json({ success: true, message: 'User is Login' })
    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: 'Internal Server Error' })
    }
}