interface Words {
	title: string;
	text: string;
	points?: string[];
}

export interface Change {
	/** Its place on the page: /changelog#play. Never change it once published. */
	id: string;
	date: string;
	href?: string;
	en: Words;
	ne: Words;
}

/** What is new on the site, for players and makers. Newest first. */
export const changelog: Change[] = [
	{
		id: 'notifications',
		date: '2027-01-02',
		href: '/account',
		en: {
			title: 'Notifications for makers',
			text: 'Your browser can now tell you when your game goes live or gets a comment, even when the site is closed. Turn it on in your account.'
		},
		ne: {
			title: 'निर्माताका लागि सूचना',
			text: 'तपाईंको खेल सार्वजनिक हुँदा वा त्यसमा प्रतिक्रिया आउँदा अब साइट बन्द हुँदा पनि ब्राउजरले खबर गर्छ। आफ्नो खाताबाट सुरु गर्नुहोस्।'
		}
	},
	{
		id: 'maker-notice',
		date: '2027-01-01',
		href: '/account',
		en: {
			title: 'Know when your game is live',
			text: 'Your account now tells you when your game goes live. If your maker page has no short address yet, you can choose one there.'
		},
		ne: {
			title: 'खेल सार्वजनिक भएको थाहा पाउनुहोस्',
			text: 'तपाईंको खेल सार्वजनिक भएपछि अब खातामै देखिन्छ। निर्माता पृष्ठको छोटो ठेगाना छैन भने त्यहीँ छान्न सकिन्छ।'
		}
	},
	{
		id: 'store-link',
		date: '2027-01-01',
		href: '/submit',
		en: {
			title: 'Fill in the form from a store link',
			text: 'Is your game on Google Play, the App Store, Steam or itch.io? Paste the link when you launch it, and we fill in what we can.',
			points: [
				'You can use a wide screenshot from the store as the cover.',
				'Check everything before you send it. You can change any part.'
			]
		},
		ne: {
			title: 'स्टोरको लिङ्कबाट फारम भर्नुहोस्',
			text: 'तपाईंको खेल Google Play, App Store, Steam वा itch.io मा छ? खेल पठाउँदा लिङ्क टाँस्नुहोस्, सकेसम्म हामी भरिदिन्छौँ।',
			points: [
				'स्टोरको चौडा स्क्रिनसटलाई कभर बनाउन सकिन्छ।',
				'पठाउनुअघि सबै जाँच्नुहोस्। जुनसुकै कुरा बदल्न सकिन्छ।'
			]
		}
	},
	{
		id: 'updates',
		date: '2026-12-31',
		href: '/devlogs',
		en: {
			title: 'Game updates',
			text: 'Makers can now tell players what changed in their game, with a version number and pictures.',
			points: [
				'The latest update shows near the top of the game’s page.',
				'Games with news also show on the home page.'
			]
		},
		ne: {
			title: 'खेलका अपडेट',
			text: 'खेलमा के बदलियो, निर्माताले अब संस्करण नम्बर र तस्बिरसहित खेलाडीलाई भन्न सक्छन्।',
			points: ['पछिल्लो अपडेट खेलको पृष्ठको माथितिर देखिन्छ।', 'नयाँ अपडेट आएका खेल गृहपृष्ठमा पनि देखिन्छन्।']
		}
	},
	{
		id: 'for-someone-else',
		date: '2026-12-31',
		href: '/submit',
		en: {
			title: 'Send in a game someone else made',
			text: 'You can now say that a game is not yours when you send it in. We credit its real maker, who can claim the page later.'
		},
		ne: {
			title: 'अरूले बनाएको खेल पठाउनुहोस्',
			text: 'खेल पठाउँदा त्यो तपाईंको होइन भनेर अब भन्न सकिन्छ। हामी साँचो निर्माताको नाम राख्छौँ, र उनले पछि पृष्ठ दाबी गर्न सक्छन्।'
		}
	},
	{
		id: 'devlogs',
		date: '2026-12-31',
		href: '/devlogs',
		en: {
			title: 'Devlogs',
			text: 'Makers can now write about the games they are building, with pictures and video.',
			points: [
				'Posts show on the game’s page, the maker’s page and the Devlogs page.',
				'You can write about a game that is not out yet, once it is listed here.',
				'We read a maker’s first post before it goes live. After that, posts go live at once.'
			]
		},
		ne: {
			title: 'डेभलग',
			text: 'निर्माताले अब आफूले बनाउँदै गरेका खेलबारे तस्बिर र भिडियोसहित लेख्न सक्छन्।',
			points: [
				'पोस्टहरू खेलको पृष्ठ, निर्माताको पृष्ठ र डेभलग पृष्ठमा देखिन्छन्।',
				'यहाँ सूचीमा भएपछि, ननिस्किएको खेलबारे पनि लेख्न सकिन्छ।',
				'निर्माताको पहिलो पोस्ट हामी पढेर मात्र सार्वजनिक गर्छौँ। त्यसपछिका पोस्ट तुरुन्तै देखिन्छन्।'
			]
		}
	},
	{
		id: 'play',
		date: '2026-12-31',
		href: '/games?play=browser',
		en: {
			title: 'Play browser games straight from the lists',
			text: 'Games that run in the browser now have a Play button that opens the game itself.',
			points: [
				'Demos say “Play demo”, so you know what you are opening.',
				'“Play in browser” on the games page shows only these games.',
				'Makers can mark any link as a demo, for the browser or for download.'
			]
		},
		ne: {
			title: 'ब्राउजरका खेल सूचीबाटै खेल्नुहोस्',
			text: 'ब्राउजरमा चल्ने खेलमा अब सिधै खेल खोल्ने “खेल्नुहोस्” बटन छ।',
			points: [
				'डेमोमा “डेमो खेल्नुहोस्” लेखिएको हुन्छ, त्यसैले के खुल्दै छ थाहा हुन्छ।',
				'खेलहरूको पृष्ठमा “ब्राउजरमा खेल्ने” छान्दा यस्ता खेल मात्र देखिन्छन्।',
				'निर्माताले ब्राउजर वा डाउनलोडको कुनै पनि लिंकलाई डेमो भनेर चिन्ह लगाउन सक्छन्।'
			]
		}
	},
	{
		id: 'charts',
		date: '2026-12-31',
		href: '/account',
		en: {
			title: 'Charts for makers',
			text: 'Your account now shows how people find your games: page views, clicks on your links, votes and comments over time.'
		},
		ne: {
			title: 'निर्माताका लागि चार्ट',
			text: 'मानिसहरूले तपाईंका खेल कसरी भेट्टाउँछन् भन्ने अब तपाईंको खातामा देखिन्छ: पृष्ठ हेराइ, लिंकमा क्लिक, भोट र टिप्पणी।'
		}
	},
	{
		id: 'vote-anywhere',
		date: '2026-12-31',
		href: '/games',
		en: {
			title: 'Vote from any list',
			text: 'Every launched game has a vote button on its card, so you no longer need to open its page first.'
		},
		ne: {
			title: 'जुनसुकै सूचीबाट भोट दिनुहोस्',
			text: 'सार्वजनिक भएका हरेक खेलको कार्डमै भोट बटन छ। अब पहिले खेलको पृष्ठ खोल्नु पर्दैन।'
		}
	},
	{
		id: 'nepali',
		date: '2026-12-31',
		href: '/',
		en: {
			title: 'The site in Nepali',
			text: 'Read Nepali Games in Nepali or English. Switch between them at the top of any page.'
		},
		ne: {
			title: 'साइट अब नेपालीमा',
			text: 'Nepali Games नेपाली वा अंग्रेजीमा पढ्नुहोस्। जुनसुकै पृष्ठको माथिबाट भाषा बदल्न सकिन्छ।'
		}
	},
	{
		id: 'trailers',
		date: '2026-12-31',
		en: {
			title: 'Trailers',
			text: 'Watch a game’s trailer without leaving the site. Makers can add one from YouTube or Vimeo.'
		},
		ne: {
			title: 'ट्रेलर',
			text: 'साइट नछोडी खेलको ट्रेलर हेर्नुहोस्। निर्माताले YouTube वा Vimeo बाट ट्रेलर थप्न सक्छन्।'
		}
	},
	{
		id: 'new-look',
		date: '2026-12-31',
		en: {
			title: 'A new look, and page addresses for makers',
			text: 'The site has a cleaner design in light and dark, with search on every page. Makers can choose their own page address.'
		},
		ne: {
			title: 'नयाँ रूप, र निर्माताका लागि आफ्नै पृष्ठ ठेगाना',
			text: 'उज्यालो र अँध्यारो दुवै रूपमा साइट अझ सफा भएको छ, र हरेक पृष्ठमा खोज्न सकिन्छ। निर्माताले आफ्नो पृष्ठको ठेगाना आफैँ छान्न सक्छन्।'
		}
	},
	{
		id: 'google',
		date: '2026-12-31',
		en: {
			title: 'Sign in with Google',
			text: 'Continue with Google to vote, comment or launch a game. Signing in with an emailed code still works.'
		},
		ne: {
			title: 'Google बाट साइन इन',
			text: 'भोट दिन, टिप्पणी गर्न वा खेल सार्वजनिक गर्न Google बाट साइन इन गर्नुहोस्। इमेलमा आउने कोडबाट पनि पहिलेजस्तै साइन इन गर्न सकिन्छ।'
		}
	},
	{
		id: 'launch-board',
		date: '2026-12-30',
		href: '/submit',
		en: {
			title: 'Launch your game here',
			text: 'Nepali Games is now a launch board. Nepali makers launch their games, and players vote for them and discuss them.'
		},
		ne: {
			title: 'आफ्नो खेल यहीँ सार्वजनिक गर्नुहोस्',
			text: 'Nepali Games अब खेल सार्वजनिक गर्ने ठाउँ हो। नेपाली निर्माताले खेल ल्याउँछन्, खेलाडीले भोट दिन्छन् र छलफल गर्छन्।'
		}
	}
];
