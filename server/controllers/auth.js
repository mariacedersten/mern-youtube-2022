import User from "../models/User.js"
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// Register user
export const register = async (req, res) => {
   try  {
     const { username, password} = req.body

     const isUsed = await User.findOne({ username })
        if (isUsed) {
        return res.status(409).json({ message: 'Username is already taken' })
        }
        const salt = bcrypt.genSaltSync(10)
        const hash = bcrypt.hashSync(password, salt)

        const newUser = new User({
            username,
            password: hash,
        })

          const token = jwt.sign(
        {
            id: newUser._id,
        },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    )

        await newUser.save()
        
        res.json({ newUser, message: 'User registered successfully' })   
     }
     catch (error) {
       res.status(500).json({ message: 'Registration failed' })
   }
   }

// Login user
export const login = async (req, res) => {
   try  {

    const { username, password} = req.body

    const user = await User.findOne({ username })
    if (!user) {
        return res.status(404).json({ message: 'User not found' })
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password)
    if (!isPasswordCorrect) {
        return res.status(400).json({ message: 'Invalid login or password' })
    }

    const token = jwt.sign(
        {
            id: user._id,
        },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    )

    res.json({ token, user, message: 'Login successful' })

   } catch (error) {
       res.status(500).json({ message: 'Authorization failed' })
   }
}

// Get Me
export const getMe = async (req, res) => {
   try  {
    const user = await User.findById(req.userId)
    if (!user) {
        return res.status(404).json({ message: 'User not found' })
    }
  const token = jwt.sign(
        {
            id: user._id,
        },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    )

    res.json({ token, user, message: 'User data retrieved successfully' })  

   } catch (error) {
       res.status(500).json({ message: 'No access' })
   }
}