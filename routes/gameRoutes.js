const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const gameSchema = new mongoose.Schema({
    name: String,
    rating: Number,
    status: String,
    releaseDate: String,
    genre: String,
    image: String
});

const Game = mongoose.model("Game", gameSchema);

router.get("/", (req, res) => {
    res.render("index");
});

router.get("/addGame", (req, res) => {
    res.render("addGame");
});

router.post("/addGame", async (req, res) => {
    const { name, rating, status } = req.body;

    try {
        const response = await fetch(
            `https://api.rawg.io/api/games?key=${process.env.API_KEY}&search=${encodeURIComponent(name)}`
        );

        const data = await response.json();

        if (!response.ok || !data.results || data.results.length === 0) {
            return res.send("Game not found. <a href='/addGame'>Try again</a>");
        }

        const gameInfo = data.results[0];

        const game = new Game({
            name: gameInfo.name,
            rating: rating,
            status: status,
            releaseDate: gameInfo.released,
            genre: gameInfo.genres.map(genre => genre.name).join(", "),
            image: gameInfo.background_image
        });

        await game.save();

        res.render("gameResult", { game: game });

    } catch (error) {
        console.log(error.message);
        res.send("Error adding game. <a href='/'>HOME</a>");
    }
});

router.get("/viewGames", async (req, res) => {
    const games = await Game.find();
    res.render("viewGames", { games: games });
});

router.post("/removeGames", async (req, res) => {
    await Game.deleteMany({});
    res.redirect("/viewGames");
});

module.exports = router;