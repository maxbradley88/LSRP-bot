
const {
  SlashCommandBuilder,
  MessageFlags,
} = require("discord.js");

const ALLOWED_USER_ID = "997445860893937667";

// Replace with the OLD MSRP server ID.
const OLD_SERVER_ID = "YOUR_OLD_SERVER_ID";

module.exports = {
  data: new SlashCommandBuilder()
    .setName("cleanup-bot-messages")
    .setDescription("Review messages sent by this bot.")
    .setDMPermission(false),

  async execute(interaction) {
    if (interaction.guildId !== OLD_SERVER_ID) {
      return interaction.reply({
        content: "This command is only available in MSRP.",
        flags: MessageFlags.Ephemeral,
      });
    }

    if (interaction.user.id !== ALLOWED_USER_ID) {
      return interaction.reply({
        content: "You are not authorised to use this command.",
        flags: MessageFlags.Ephemeral,
      });
    }

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral,
    });

    const botId = interaction.client.user.id;
    const results = [];
    let total = 0;

    const channels =
      await interaction.guild.channels.fetch();

    for (const channel of channels.values()) {
      if (!channel?.messages?.fetch) continue;

      let before;
      let count = 0;

      while (true) {
        let batch;

        try {
          batch = await channel.messages.fetch({
            limit: 100,
            ...(before ? { before } : {}),
          });
        } catch {
          break;
        }

        if (!batch.size) break;

        const messages = [...batch.values()];

        before =
          messages[messages.length - 1].id;

        for (const message of messages) {
          if (message.author.id === botId) {
            count++;
          }
        }

        if (batch.size < 100) break;
      }

      if (count > 0) {
        total += count;

        results.push({
          name: channel.name,
          count,
        });
      }
    }

    results.sort((a, b) => b.count - a.count);

    const summary = results
      .slice(0, 15)
      .map(item => `#${item.name}: ${item.count}`)
      .join("\n");

    await interaction.editReply(
      `**Bot message cleanup preview**\n\n` +
      `Messages found: **${total}**\n` +
      `Channels containing messages: **${results.length}**\n\n` +
      (summary || "No bot messages found.") +
      `\n\nNo messages have been deleted.`
    );
  },
};
