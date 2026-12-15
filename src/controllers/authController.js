import User from "../models/User.js";
import passwordService from "../services/passwordService.js";
import tokenService from "../services/tokenService.js";
import fileService from "../services/fileService.js";

export default new class AuthController{
    async register(req , res){
        try {
            const {email , password , name} = req.body
            if (!email || !password || !name) {
                return res.status(400).json({message: "Заполните все поля"})
            }

            const condidate = await User.findOne({email})
            if (condidate) {
                return res.status(400).json({message: "Email занят"})
            }

            let avatar = ""
            if (req.files && req.files.avatar) {
                avatar = await fileService.saveFile(req.files.avatar)
            }

            const hashPassword = await passwordService.hashPassword(password)

            const user = await User.create({
                email,
                password: hashPassword,
                name,
                avatar
            })
            const token = tokenService.generateToken(user._id)
            res.status(201).json({
                token,
                user:{
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    avatar: user.avatar
                }
            })
        } catch (err) {
            res.status(500).json({message: "Ошибка при регистрации: " + err})
        }
    }

    async login(req,res){
        try {
            const {email , password} = req.body

            if (!email || !password) {
                return res.status(400).json({message: "Email и пароль обязательны"})
            }

            const user = await User.findOne({email}).select("+password")

            if (!user) {
                return res.status(400).json({message: "Неверные данные"})
            }
            const ok = await passwordService.comparePassword(password , user.password)

            if (!ok) {
              return res.status(400).json({message: "Неверные данные"})
            }

            const token = tokenService.generateToken(user._id)

            res.json({
                token,
                user:{
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    avatar: user.avatar
                }
            })

        } catch (err) {
            res.status(500).json({message: "Ошибка при авторизации: " + err})
        }
    }

    async getProfile(req , res){
        const {_id , email , name , avatar} = req.user

        res.json({id:_id , email , name , avatar})
    }

    async updateProfile(req , res){
        try {
            const {email , password , name} = req.body
            const user = await User.findById(req.user._id)

            if (email && email !== user.email) {
                const condidate = await User.findOne({email})
                if (condidate) {
                    return res.status(400).json({message: "Email занят"})
                }
                user.email = email
            }
            if (name) {
                user.name = name
            }
            if (password) {
                user.password = await passwordService.hashPassword(password)
            }
            if (req.files && req.files.avatar) {
                user.avatar = await fileService.saveFile(req.files.avatar)
            }

            await user.save()

            res.json({id: user._id , email: user.email , name: user.name , avatar: user.avatar})
        } catch (err) {
            res.status(500).json({message: "Ошибка при обновлении профиля: " + err})
        }
    }
}
