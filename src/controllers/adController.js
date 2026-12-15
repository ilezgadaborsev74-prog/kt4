import Ad from "../models/Ad.js";
import fileService from "../services/fileService.js";

export default new class AdController {
    async CreateAd(req, res) {
        try {
            const { title, description, price, category, city } = req.body
            if (!title || !description || !price || !category || !city) {
                return res.status(400).json({ message: "Заполните title, description, price, category и city" })
            }

            let images = []
            if (req.files && req.files.images) {
                images = await fileService.saveFiles(req.files.images)
            }

            const newAd = await Ad.create({
                title, description, price, category, city, images,
                userId: req.user._id
            })
            res.status(201).json(newAd)
        } catch (err) {
            res.status(500).json({ message: "Ошибка при добавлении объявления: " + err })
        }
    }


    async GetAds(req, res) {
        try {
            const { category, city } = req.query

            const filter = {}
            if (category) filter.category = category
            if (city) filter.city = city

            const ads = await Ad.find(filter)
            res.status(200).json(ads)
        } catch (err) {
            res.status(500).json({ message: "Ошибка при получении объявлений: " + err })
        }
    }

    async GetAd(req, res) {
        try {
            const { id } = req.params
            const ad = await Ad.findById(id)
            if (!ad) {
                return res.status(404).json({ message: "Объявление не найдено" })
            }
            res.status(200).json(ad)
        } catch (err) {
            res.status(500).json({ message: "Ошибка при получении объявления: " + err })
        }
    }

    async UpdateAd(req, res) {
        try {
            const { id } = req.params
            const ad = await Ad.findById(id)
            if (!ad) {
                return res.status(404).json({ message: "Объявление не найдено" })
            }
            if (ad.userId.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: "Это не ваше объявление" })
            }

            const { title, description, price, category, city } = req.body
            if (title) ad.title = title
            if (description) ad.description = description
            if (price) ad.price = price
            if (category) ad.category = category
            if (city) ad.city = city

            if (req.files && req.files.images) {
                ad.images = await fileService.saveFiles(req.files.images)
            }

            await ad.save()
            res.json(ad)
        } catch (err) {
            res.status(500).json({ message: "Ошибка при обновлении объявления: " + err })
        }
    }

    async DeleteAd(req, res) {
        try {
            const { id } = req.params
            const ad = await Ad.findById(id)
            if (!ad) {
                return res.status(404).json({ message: "Объявление не найдено" })
            }
            if (ad.userId.toString() !== req.user._id.toString()) {
                return res.status(403).json({ message: "Это не ваше объявление" })
            }

            await ad.deleteOne()
            res.status(200).json({ message: "Объявление удалено" })
        } catch (err) {
            res.status(500).json({ message: "Ошибка при удалении объявления: " + err })
        }
    }
}
