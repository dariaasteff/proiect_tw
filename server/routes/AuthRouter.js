import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../entities/User.js';
import Organizer from '../entities/Organizer.js';
import Participant from '../entities/Participant.js';

const AuthRouter = express.Router();

//Ruta de inregistrare
AuthRouter.post('/register', async (req, res) => {
    try {
        const { email, password, role, firstName, lastName, extraInfo } = req.body;

        //verificam daca userul exista deja
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email-ul este deja utilizat." });
        }

        //transformam parola in hash
        const hashedPassword = await bcrypt.hash(password, 10);

        //cream intrarea in tabela User
        const newUser = await User.create({
            email,
            password: hashedPassword,
            role
        });

        //cream profilul specific in functie de rol
        if (role === 'OE') {
            await Organizer.create({
                userId: newUser.id,
                firstName,
                lastName,
                department: extraInfo
            });
        } else if (role === 'PARTICIPANT') {
            await Participant.create({
                userId: newUser.id,
                firstName,
                lastName,
                universityId: extraInfo
            });
        }

        res.status(201).json({ message: "Cont creat cu succes!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//ruta de Login
AuthRouter.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        //cautam userul in tabela principala
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: "Utilizatorul nu a fost gasit." });
        }

        //verificam parola
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Parola incorecta." });
        }

        //generam token-ul JWT 
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'secret_cheie',
            { expiresIn: '24h' }
        );

        res.status(200).json({
            token,
            role: user.role,
            userId: user.id
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default AuthRouter;