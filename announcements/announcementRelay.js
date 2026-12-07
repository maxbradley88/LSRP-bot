'use strict';

const {
  PermissionFlagsBits,
  MessageFlags,
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
} = require('discord.js');

// Preserve the regular LSRP announcement relay channels.
const ANNOUNCEMENTS_CHANNEL_IDS = new Set([
  (process.env.LSRP_TRANSFER_PUBLIC_ANNOUNCEMENTS || '0'), // General announcements
  (process.env.LSRP_TRANSFER_MEDIA_NOTICES || '0'), // Media announcements
]);

// Liberty: exactly one still image, no message text or other content.
const LIBERTY_CHANNEL_ID = '1579092303174176934';
const LIBERTY_POST_ROLES = new Set([
  '1579092299068215361',
  '1579092299118420134',
  '1579092299118420140',
]);

const STILL_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/heif',
]);
const STILL_IMAGE_EXT = /\.(png|jpe?g|webp|avif|heic|heif)$/i;

function hasLibertyPostingRole(member) {
  return member?.roles?.cache?.some(role => LIBERTY_POST_ROLES.has(role.id)) || false;
}

function isStillImage(attachment) {
  if (!attachment) return false;
  const mime = String(attachment.contentType || '').split(';')[0].toLowerCase();
  if (mime) return STILL_IMAGE_MIMES.has(mime);
  return STILL_IMAGE_EXT.test(attachment.name || '');
}

async function rejectLibertyPost(message, reason) {
  try {
    await message.delete();
  } catch (error) {
    console.error('[LIBERTY] Could not delete invalid upload:', error);
  }
  await message.author.send(`Your post in <#${LIBERTY_CHANNEL_ID}> was removed. ${reason}`)
    .catch(() => {});
}

async function repostLibertyImage(message) {
  const member = message.member ||
    await message.guild.members.fetch(message.author.id).catch(() => null);

  if (!hasLibertyPostingRole(member)) {
    await rejectLibertyPost(message, 'Only authorised Liberty staff can post in that channel.');
    return;
  }

  const attachments = [...message.attachments.values()];
  const valid =
    !message.content?.trim() &&
    attachments.length === 1 &&
    isStillImage(attachments[0]) &&
    !message.stickers?.size &&
    !message.embeds?.length &&
    !message.poll;

  if (!valid) {
    await rejectLibertyPost(
      message,
      'Please upload **exactly one still photo**, with **no text, links, GIFs, videos, stickers, or additional attachments**.'
    );
    return;
  }

  const photo = attachments[0];
  const extension = (photo.name || '').match(/\.(png|jpe?g|webp|avif|heic|heif)$/i)?.[0]?.toLowerCase() || '.png';
  const filename = `liberty-${message.id}${extension}`;

  const container = new ContainerBuilder()
    .addMediaGalleryComponents(
      new MediaGalleryBuilder().addItems(
        new MediaGalleryItemBuilder().setURL(`attachment://${filename}`)
      )
    )
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(`-# Credits: <@${message.author.id}>`)
    );

  // Only delete the original once the replacement is posted successfully.
  await message.channel.send({
    components: [container],
    files: [{ attachment: photo.url, name: filename }],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [], repliedUser: false },
  });
  await message.delete().catch(error =>
    console.error('[LIBERTY] Reposted image, but could not remove original:', error)
  );
}

async function repostAnnouncement(message) {
  const files = [...message.attachments.values()].map(attachment => ({
    attachment: attachment.url,
    name: attachment.name || undefined,
    description: attachment.description || undefined,
  }));
  const stickers = [...message.stickers.values()].map(sticker => sticker.id).filter(Boolean);
  const payload = {
    allowedMentions: { parse: ['users', 'roles', 'everyone'], repliedUser: false },
  };
  if (message.content?.length) payload.content = message.content;
  if (files.length) payload.files = files;
  if (stickers.length) payload.stickers = stickers;
  if (!payload.content && !payload.files && !payload.stickers) return;

  await message.channel.send(payload);
  await message.delete().catch(error =>
    console.error('[ANNOUNCEMENT RELAY] Reposted but could not delete original:', error)
  );
}

module.exports = function registerAnnouncementRelay(client) {
  client.on('messageCreate', async message => {
    if (!message?.guild || message.author?.bot || message.webhookId) return;
    if (!message.channel?.isTextBased?.()) return;

    const liberty = message.channelId === LIBERTY_CHANNEL_ID;
    if (!liberty && !ANNOUNCEMENTS_CHANNEL_IDS.has(message.channelId)) return;

    try {
      const me = message.guild.members.me || await message.guild.members.fetchMe();
      const permissions = message.channel.permissionsFor(me);
      const needed = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageMessages];
      if (liberty) needed.push(PermissionFlagsBits.AttachFiles);
      if (!permissions || !needed.every(permission => permissions.has(permission))) {
        console.error(`[ANNOUNCEMENT RELAY] Missing bot permissions in channel ${message.channelId}`);
        return;
      }

      if (liberty) await repostLibertyImage(message);
      else await repostAnnouncement(message);
    } catch (error) {
      console.error('[ANNOUNCEMENT RELAY ERROR]', error);
    }
  });
};
