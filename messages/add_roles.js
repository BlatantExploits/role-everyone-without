const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

const { PermissionsBitField } = require("discord.js");

module.exports = {
    name: "roleall",
    aliases: ["ra"],
    description: "Add a role to every member that doesn't have it",

    async execute(message, client, args) {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.reply("You don't have permission to use this command.");
        }

        const role =
            message.mentions.roles.first() ||
            (args[0]
                ? await message.guild.roles.fetch(args[0]).catch(() => null)
                : null);

        if (!role) {
            return message.reply("Please provide a valid role.");
        }

        if (role.position >= message.guild.members.me.roles.highest.position) {
            return message.reply("That role is higher than or equal to my highest role.");
        }

        await message.guild.members.fetch();

        const without_role = message.guild.members.cache.filter(
            member =>
                !member.user.bot &&
                !member.roles.cache.has(role.id)
        );

        if (!without_role.size) {
            return message.reply("Everyone already has that role.");
        }

        let success = 0;
        let failed = 0;
        let processed = 0;

        const total = without_role.size;

        const progressMsg = await message.channel.send(
            `Starting...\nProcessed: 0/${total}\nSuccess: 0\nFailed: 0`
        );

        for (const [_, member] of without_role) {
            try {
                await member.roles.add(role);
                success++;

                await wait(500);
            } catch (err) {
                failed++;

                console.log(
                    `Failed to add role to ${member.user.tag}:`,
                    err.message
                );

                await wait(5000);
            }

            processed++;

            if (processed % 5 === 0 || processed === total) {
                await progressMsg.edit(
                    `Adding ${role.name}...\n` +
                    `Processed: ${processed}/${total}\n` +
                    `Success: ${success}\n` +
                    `Failed: ${failed}`
                ).catch(() => null);
            }
        }

        await progressMsg.edit(
            `Done adding ${role.name}.\n` +
            `Processed: ${processed}/${total}\n` +
            `Success: ${success}\n` +
            `Failed: ${failed}`
        ).catch(() => null);
    }
};