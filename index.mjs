import express from "express";
import { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } from "discord.js";
import { FamPayGateway, verifyWebhookSignature } from "fampay-gateway";

const {
  DISCORD_TOKEN,
  GUILD_ID,
  VIP_ROLE_ID,
  MERCHANT_CODE,
  WEBHOOK_SECRET,
  PUBLIC_WEBHOOK_URL,
  PORT = "3000",
} = process.env;

const gw = new FamPayGateway({ merchantCode: MERCHANT_CODE });
const pendingOrders = new Map();

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);
  const cmd = new SlashCommandBuilder()
    .setName("buyvip")
    .setDescription("Buy VIP Role via instant UPI (0% fee, automated verification)");
  const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);
  await rest.put(Routes.applicationGuildCommands(client.user.id, GUILD_ID), { body: [cmd.toJSON()] });
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== "buyvip") return;
  await interaction.deferReply({ ephemeral: true });
  try {
    const order = await gw.createOrder({
      amount: 49,
      note: `Discord VIP - ${interaction.user.id}`,
      webhookUrl: PUBLIC_WEBHOOK_URL,
    });
    pendingOrders.set(order.orderId, interaction.user.id);
    await interaction.editReply(
      `Pay **INR 49** via UPI (GPay / PhonePe / Paytm / FamPay):\n${order.payUrl}\n\nYour VIP role will be granted automatically once payment verifies!`
    );
  } catch {
    await interaction.editReply("Could not create UPI payment link. Please try again.");
  }
});

const app = express();
app.use(express.raw({ type: "application/json" }));

app.post("/webhook/fampay", async (req, res) => {
  const sig = req.header("x-srking-signature") || "";
  if (!verifyWebhookSignature(req.body, sig, WEBHOOK_SECRET)) {
    return res.status(401).json({ ok: false });
  }
  const event = JSON.parse(req.body.toString("utf8"));
  if (event.event === "payment.verified") {
    const userId = pendingOrders.get(event.orderId);
    if (userId) {
      try {
        const guild = await client.guilds.fetch(GUILD_ID);
        const member = await guild.members.fetch(userId);
        await member.roles.add(VIP_ROLE_ID);
        pendingOrders.delete(event.orderId);
      } catch (e) {
        console.error("Role grant failed:", e);
      }
    }
  }
  res.json({ ok: true });
});

app.listen(Number(PORT), () => console.log(`Webhook server listening on :${PORT}`));
client.login(DISCORD_TOKEN);
