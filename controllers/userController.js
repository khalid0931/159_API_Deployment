const db = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const User = db.User;

async function register(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email dan password wajib diisi."
            });
        }

        const existingUser = await User.findOne({
            where: { email }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email sudah terdaftar."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            email,
            password: hashedPassword
        });

        return res.status(201).json({
            message: "Registrasi berhasil",
            data: {
                id: user.id,
                email: user.email
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email dan password wajib diisi."
            });
        }

        const user = await User.findOne({
            where: { email }
        });

        if (!user) {
            return res.status(401).json({
                message: "Email atau password salah"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Email atau password salah"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES || "1d"
            }
        );

        return res.status(200).json({
            message: "Login berhasil",
            token
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

async function getAllUsers(req, res) {
    try {
        const users = await User.findAll({
            attributes: ["id", "email", "createdAt", "updatedAt"]
        });

        return res.status(200).json({
            message: "Data user berhasil diambil",
            data: users
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

async function getUserById(req, res) {
    try {
        const user = await User.findByPk(req.params.id, {
            attributes: ["id", "email", "createdAt", "updatedAt"]
        });

        if (!user) {
            return res.status(404).json({
                message: "User tidak ditemukan"
            });
        }

        return res.status(200).json({
            message: "Detail user berhasil diambil",
            data: user
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

async function updateUser(req, res) {
    try {
        const { email, password } = req.body;
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User tidak ditemukan"
            });
        }

        const updatedData = {};
        if (email) updatedData.email = email;
        if (password) updatedData.password = await bcrypt.hash(password, 10);

        await user.update(updatedData);

        return res.status(200).json({
            message: "User berhasil diperbarui",
            data: {
                id: user.id,
                email: user.email
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

async function deleteUser(req, res) {
    try {
        const user = await User.findByPk(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User tidak ditemukan"
            });
        }

        await user.destroy();

        return res.status(200).json({
            message: "User berhasil dihapus"
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    register,
    login,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};