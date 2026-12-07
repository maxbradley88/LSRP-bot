module.exports = {

    // DASHBOARD
    dashboardText:
    '**Need assistance?**\nSelect the category below that best matches your request. Our support team will assist you as soon as possible.',
    dashboardImage: './images/ticket-dashboard.png',


    // TICKET RULES BUTTON
    ticketRulesButton: {
        label: 'Ticket Rules',
        icon: 'clipboard-list',
        buttonColor: 'Secondary',
        message:
            '# Support Rules\n\n' +
            'Welcome to our **Support Channel!** Here, you can receive assistance, report or appeal a decision, request an interview for a rank, and ask any questions you may have.\n\n' +
            'Our friendly and dedicated staff are here to help you, but we ask that you treat them with the same respect and courtesy they show you. To ensure our support system remains a **safe, fair, and welcoming environment** for everyone, please follow the rules below:\n\n' +
            '## 1. Remain respectful to staff\n' +
            'Please communicate with all staff members in a polite and respectful manner.\n\n' +
            '## 2. Do not ping staff\n' +
            'Please do not directly ping, mention, or mass-mention staff members regarding your ticket.\n\n' +
            '## 3. Cooperate with staff requests\n' +
            'Please cooperate with reasonable requests made by our staff while your ticket is being handled.\n\n' +
            '## 4. Remember that staff are people too\n' +
            'Our staff volunteer their time to assist the community. Please be patient and respectful while they work to resolve your request.\n\n' +
            '## ⚠️ Failure to Follow the Rules\n' +
            'Failure to comply with any of the above rules may result in your **ticket being voided and the situation being referred for further investigation.**\n\n' +
            'By selecting **Yes** when creating a ticket, you confirm that you have read, understood, and agree to follow the rules of our Support System.\n\n' +
            '---\n\n' +
            '## LSRP Foundership Team'
    },


    // INFORMATION BUTTON
    informationButton: {
        label: 'Information',
        icon: 'circle-info',
        buttonColor: 'Secondary',
        message:
            '# Support System Information\n\n' +
            '**General Support:**\n' +
            'Answered by Support Staff (SS)\n' +
            'General questions - Low maintenance issues.\n\n' +
            '**Report:**\n' +
            'Answered by Reports & Appeals Support (R/A)\n' +
            'Make a report against a user or issue in the server. - include evidence\n\n' +
            '**Appeal:**\n' +
            'Answered by Reports & Appeals Support (R/A)\n' +
            'Appeal any moderation made against you - must give evidence\n\n' +
            '**Other:**\n' +
            'Answered by Support Staff (SS)\n' +
            'Passed onto whoever required.'
    },


    // ==========================================
    // TICKET LIMITS PER USER
    // ==========================================

    // General Support + Other combined
    maxSupportTicketsPerUser: 2,

    // Higher Up
    maxSeniorTicketsPerUser: 1,

    // Reports + Appeals combined
    maxReportsAppealsTicketsPerUser: 5,


    // SERVER CHANNELS
    communitySupportChannelId: '1579092302410809399',
    dashboardChannelId: '1579092301119094787',
    transcriptChannelId: '1579092306168909977',


    // TICKET CATEGORIES
    supportCategoryId: '1579092306168909978',
    seniorCategoryId: '1579092306168909979',
    reportsAppealsCategoryId: '1579092306168909980',


    // STAFF ROLES
    supportStaffRoleId: '1579092299013554325',
    seniorSupportStaffRoleId: '1579092299068215357',
    reportsAppealsRoleId: '1579092299068215358',


    // ==========================================
    // TICKET TYPES
    // ==========================================

    ticketTypes: {

        general: {
            name: 'General Support',
            icon: 'circle-help',
            description: 'Get help with a general question or issue.',
            category: 1,
            roleId: '1579092299013554325',
            buttonColor: 'Primary',

            questions: [

                {
                    id: 'issue',
                    label: 'What do you need help with?',
                    placeholder: 'Describe your issue...',
                    style: 'Paragraph',
                    required: true
                },

                {
                    id: 'rules_read',
                    label: 'Have you read our rules?',
                    placeholder: 'Please confirm that you have read our rules.',
                    type: 'dropdown',
                    options: [
                        {
                            label: 'Yes',
                            value: 'yes'
                        }
                    ],
                    required: true
                }

            ]
        },


        higherup: {
            name: 'Request a Higher Up',
            icon: 'arrow-up-circle',
            description: 'Request assistance from a member of Senior Support Staff.',
            category: 2,
            roleId: '1579092299068215357',
            buttonColor: 'Secondary',

            questions: [

                {
                    id: 'issue',
                    label: 'What do you need help with?',
                    placeholder: 'Describe your issue...',
                    style: 'Paragraph',
                    required: true
                },

                {
                    id: 'rules_read',
                    label: 'Have you read our rules?',
                    placeholder: 'Please confirm that you have read our rules.',
                    type: 'dropdown',
                    options: [
                        {
                            label: 'Yes',
                            value: 'yes'
                        }
                    ],
                    required: true
                }

            ]
        },


        report: {
            name: 'Report',
            icon: 'triangle-alert',
            description: 'Report a user with evidence of rule-breaking.',
            category: 3,
            roleId: '1579092299068215358',
            buttonColor: 'Danger',

            questions: [

                {
                    id: 'Username',
                    label: 'Username',
                    placeholder: 'What is the roblox username you are reporting?',
                    style: 'Short',
                    required: true
                },

                {
                    id: 'Information',
                    label: 'Information',
                    placeholder: 'Please provide information that will be useful to the staff in investigating this report.',
                    style: 'Paragraph',
                    required: true
                },

                {
                    id: 'Evidence',
                    label: 'Evidence',
                    placeholder: 'Please provide a link to any evidence regarding this report.',
                    style: 'Short',
                    required: false
                },

                {
                    id: 'rules_read',
                    label: 'Have you read our rules?',
                    placeholder: 'Please confirm that you have read our rules.',
                    type: 'dropdown',
                    options: [
                        {
                            label: 'Yes',
                            value: 'yes'
                        }
                    ],
                    required: true
                }

            ]
        },


        appeal: {
            name: 'Appeal',
            icon: 'clipboard-list',
            description: 'Submit an appeal for incorrect moderation.',
            category: 3,
            roleId: '1579092299068215358',
            buttonColor: 'Success',

            questions: [

                {
                    id: 'Username',
                    label: 'Username',
                    placeholder: 'What is your roblox username?',
                    style: 'Short',
                    required: true
                },

                {
                    id: 'Information',
                    label: 'Information',
                    placeholder: 'Please provide information that will be useful to the staff in investigating this appeal.',
                    style: 'Paragraph',
                    required: true
                },

                {
                    id: 'Evidence',
                    label: 'Evidence',
                    placeholder: 'Please provide a link to any evidence regarding this appeal.',
                    style: 'Short',
                    required: false
                },

                {
                    id: 'rules_read',
                    label: 'Have you read our rules?',
                    placeholder: 'Please confirm that you have read our rules.',
                    type: 'dropdown',
                    options: [
                        {
                            label: 'Yes',
                            value: 'yes'
                        }
                    ],
                    required: true
                }

            ]
        },


        other: {
            name: 'Other',
            icon: 'ellipsis',
            description: 'Get support for other requests.',
            category: 1,
            roleId: '1579092299013554325',
            buttonColor: 'Secondary',

            questions: [

                {
                    id: 'issue',
                    label: 'What do you need help with?',
                    placeholder: 'Describe your issue...',
                    style: 'Paragraph',
                    required: true
                },

                {
                    id: 'rules_read',
                    label: 'Have you read our rules?',
                    placeholder: 'Please confirm that you have read our rules.',
                    type: 'dropdown',
                    options: [
                        {
                            label: 'Yes',
                            value: 'yes'
                        }
                    ],
                    required: true
                }

            ]
        }

    }
};