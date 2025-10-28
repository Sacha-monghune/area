import { Client, GatewayIntentBits } from "discord.js";
import axios from "axios";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const DISCORD_TOKEN = "MTQyMDI3NjE2NjMzMzMwNDg0Mw.GuCzi3.nI_lDo7R3aD2VJbTikEUYozXthdDC3h2BF6djI";
const WEBHOOK_URL = "http://localhost:8080/webhook/discord";

client.on("ready", () => {
  console.log(`Connecté en tant que ${client.user?.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  console.log(`Message du channel ${message.channelId}`);
  if (!message.content.includes("#todo")) return;

  console.log(`Message #todo détecté : ${message.content}`);

  const userId = await axios.get(`http://localhost:8080/auth/user/discord/${message.author.id}`)
  try {
    await axios.post(WEBHOOK_URL, {
      userId: userId.data,
      content: message.content,
      channelId: message.channelId,
    });
    console.log("Envoyé au backend");
    message.reply("Tâche ajoutée à Notion !");
  } catch (err) {
    console.error("Erreur webhook :", err.message);
  }
});

client.login(DISCORD_TOKEN);
