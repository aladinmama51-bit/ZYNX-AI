const { randomString, getTime, convertTime } = global.utils;
const { createCanvas } = require("canvas");

const rows = [
	{
		col: 4,
		row: 10,
		rewardPoint: 1
	},
	{
		col: 5,
		row: 12,
		rewardPoint: 2
	},
	{
		col: 6,
		row: 15,
		rewardPoint: 3
	}
];

module.exports = {
	config: {
		name: "guessnumber",
		aliases: ["guessnum"],
		version: "1.2",
		author: "ZYNX",
		countDown: 5,
		role: 0,
		description: {
			bn: "সংখ্যা অনুমান করার গেম",
			en: "Guess number game"
		},
		category: "game",
		guide: {
			bn: "  {pn} [4 | 5 | 6] [single | multi]: নতুন গেম শুরু করুন\n"
				+ "   উদাহরণ: {pn} বা {pn} 4 single\n"
				+ "   {pn} rank <page>: র‍্যাংকিং দেখুন\n"
				+ "   {pn} info [@tag | reply | uid]: ইউজার ইনফো দেখুন\n"
				+ "   {pn} reset: র‍্যাংকিং রিসেট করুন (অ্যাডমিন)",
			en: "  {pn} [4 | 5 | 6] [single | multi]: create a new game\n"
				+ "   Example: {pn} or {pn} 4 single\n"
				+ "   {pn} rank <page>: view ranking\n"
				+ "   {pn} info [@tag | reply | uid]: view rank info\n"
				+ "   {pn} reset: reset ranking (admin only)"
		}
	},

	langs: {
		bn: {
			charts: "🏆 | লিডারবোর্ড:\n%1",
			pageInfo: "পৃষ্ঠা %1/%2",
			noScore: "⭕ | এখনো কোনো স্কোর রেকর্ড হয়নি।",
			noPermissionReset: "⚠️ | লিডারবোর্ড রিসেট করার অনুমতি আপনার নেই।",
			notFoundUser: "⚠️ | ID %1 এর কোনো র‍্যাংক তথ্য পাওয়া যায়নি।",
			userRankInfo: "🏆 | র‍্যাংক তথ্য:\nনাম: %1\nপয়েন্ট: %2\nমোট ম্যাচ: %3\nজয়: %4\n%5\nপরাজয়: %6\nজয়ের হার: %7%\nমোট খেলার সময়: %8",
			digits: "%1 ডিজিট: %2",
			resetRankSuccess: "✅ | লিডারবোর্ড সফলভাবে রিসেট হয়েছে।",
			invalidCol: "⚠️ | ডিজিটের সংখ্যা 4, 5 অথবা 6 দিন।",
			invalidMode: "⚠️ | মোড single অথবা multi দিন।",
			created: "✅ | গেম বোর্ড তৈরি হয়েছে।",
			gameName: "GUESS NUMBER GAME",
			gameGuide: "⏳ | খেলার নিয়ম:\nআপনার কাছে %1টি সুযোগ আছে। বামে সঠিক ডিজিটের সংখ্যা এবং ডানে সঠিক অবস্থানে থাকা ডিজিটের সংখ্যা দেখানো হবে।",
			gameNote: "📄 | নোট:\n0 থেকে 9 পর্যন্ত প্রতিটি ডিজিট একবার করে ব্যবহৃত হবে এবং শুরুতে 0 থাকতে পারে।",
			replyToPlayGame: "🎮 | নিচের ছবিতে রিপ্লাই দিয়ে %1 ডিজিটের সংখ্যা লিখুন।",
			invalidNumbers: "⚠️ | অনুগ্রহ করে ঠিক %1টি সংখ্যা লিখুন।",
			win: "🎉 | অভিনন্দন! %2 বার চেষ্টায় %1 নম্বরটি ধরেছেন এবং %3 পয়েন্ট জিতেছেন।",
			loss: "🤦‍♂️ | আপনি হেরে গেছেন! সঠিক নম্বর ছিল %1।"
		},
		en: {
			charts: "🏆 | Ranking:\n%1",
			pageInfo: "Page %1/%2",
			noScore: "⭕ | There is no one who has scored.",
			noPermissionReset: "⚠️ | You do not have permission to reset the ranking.",
			notFoundUser: "⚠️ | Could not find user with id %1 in the ranking.",
			userRankInfo: "🏆 | Ranking information:\nName: %1\nScore: %2\nNumber of games: %3\nNumber of wins: %4\n%5\nNumber of losses: %6\nWin rate: %7%\nTotal play time: %8",
			digits: "%1 digits: %2",
			resetRankSuccess: "✅ | Reset the ranking successfully.",
			invalidCol: "⚠️ | Please enter the number of digits of the number to guess is 4, 5 or 6",
			invalidMode: "⚠️ | Please enter the game mode is single or multi",
			created: "✅ | Create game successfully.",
			gameName: "GUESS NUMBER GAME",
			gameGuide: "⏳ | How to play:\nYou have %1 guesses.\nAfter each guess, you will get additional hints of the number of correct digits (shown on the left) and the number of correct positions (shown on the right).",
			gameNote: "📄 | Note:\nThe number is formed with digits from 0 to 9, each digit appears only once and the number can start with 0.",
			replyToPlayGame: "🎮 | Reply to the message below with the image of %1 numbers you guess to play the game.",
			invalidNumbers: "⚠️ | Please enter %1 numbers you want to guess",
			win: "🎉 | Congratulations you guessed the number %1 after %2 guesses and received %3 bonus points.",
			loss: "🤦‍♂️ | You lost, the correct number is %1."
		}
	},

	onStart: async function ({ message, event, getLang, commandName, args, globalData, usersData, role }) {
		if (args[0] == "rank") {
			const rankGuessNumber = await globalData.get("rankGuessNumber", "data", []);
			if (!rankGuessNumber.length)
				return message.reply(getLang("noScore"));

			const page = Math.max(1, parseInt(args[1]) || 1);
			const maxUserOnePage = 30;
			const totalPages = Math.max(1, Math.ceil(rankGuessNumber.length / maxUserOnePage));

			let rankGuessNumberHandle = await Promise.all(
				rankGuessNumber.slice((page - 1) * maxUserOnePage, page * maxUserOnePage).map(async item => {
					const userName = await usersData.getName(item.id);
					return {
						...item,
						userName,
						winNumber: item.wins?.length || 0,
						lossNumber: item.losses?.length || 0
					};
				})
			);

			rankGuessNumberHandle = rankGuessNumberHandle.sort((a, b) => b.winNumber - a.winNumber);
			const medals = ["🥇", "🥈", "🥉"];
			const rankGuessNumberText = rankGuessNumberHandle.map((item, index) => {
				const medal = medals[index] || `${index + 1}.`;
				return `${medal} ${item.userName} - ${item.winNumber} wins - ${item.lossNumber} losses`;
			}).join("\n");

			return message.reply(
				getLang("charts", rankGuessNumberText || getLang("noScore")) +
				"\n" +
				getLang("pageInfo", page, totalPages)
			);
		}
		else if (args[0] == "info") {
			const rankGuessNumber = await globalData.get("rankGuessNumber", "data", []);
			let targetID;
			if (event.mentions && Object.keys(event.mentions).length)
				targetID = Object.keys(event.mentions)[0];
			else if (event.messageReply)
				targetID = event.messageReply.senderID;
			else if (args[1] && !isNaN(args[1]))
				targetID = args[1];
			else
				targetID = event.senderID;

			const userDataGuessNumber = rankGuessNumber.find(item => String(item.id) == String(targetID));
			if (!userDataGuessNumber)
				return message.reply(getLang("notFoundUser", targetID));

			const userName = await usersData.getName(targetID);
			const pointsReceived = userDataGuessNumber.points || 0;
			const winsArr = userDataGuessNumber.wins || [];
			const lossesArr = userDataGuessNumber.losses || [];
			const winNumber = winsArr.length;
			const lossNumber = lossesArr.length;
			const playNumber = winNumber + lossNumber;
			const winRate = playNumber > 0 ? ((winNumber / playNumber) * 100).toFixed(2) : "0.00";

			const winInfo = {};
			for (const item of winsArr) {
				winInfo[item.col] = winInfo[item.col] ? winInfo[item.col] + 1 : 1;
			}

			const totalTimeMs =
				winsArr.reduce((a, b) => a + (Number(b.timeSuccess) || 0), 0) +
				lossesArr.reduce((a, b) => a + (Number(b.timeSuccess) || 0), 0);
			const playTime = convertTime(totalTimeMs);

			const breakdown = Object.keys(winInfo)
				.map(item => `  + ${getLang("digits", item, winInfo[item])}`)
				.join("\n");

			return message.reply(
				getLang("userRankInfo", userName, pointsReceived, playNumber, winNumber, breakdown, lossNumber, winRate, playTime)
			);
		}
		else if (args[0] == "reset") {
			if (role < 2)
				return message.reply(getLang("noPermissionReset"));
			await globalData.set("rankGuessNumber", [], "data");
			return message.reply(getLang("resetRankSuccess"));
		}

		const joinedArgs = args.join(" ");
		const col = parseInt(joinedArgs.match(/(\d+)/)?.[1] || 4, 10);
		const levelOfDifficult = rows.find(item => item.col == col);
		if (!levelOfDifficult)
			return message.reply(getLang("invalidCol"));

		const modeMatch = joinedArgs.match(/(single|multi|-s|-m)/i)?.[1]?.toLowerCase() || "single";
		const mode = modeMatch === "-m" ? "multi" : modeMatch === "-s" ? "single" : modeMatch;
		const row = levelOfDifficult.row || 10;

		const options = {
			col,
			row,
			timeStart: parseInt(getTime("x"), 10) || Date.now(),
			numbers: [],
			tryNumber: 0,
			ctx: null,
			canvas: null,
			answer: randomString(col, true, "0123456789"),
			gameName: getLang("gameName"),
			gameGuide: getLang("gameGuide", row),
			gameNote: getLang("gameNote")
		};

		const gameData = guessNumberGame(options);
		gameData.mode = mode;

		const guideMessage = await message.reply(
			`${getLang("created")}\n\n${getLang("gameGuide", row)}\n\n${getLang("gameNote")}\n\n${getLang("replyToPlayGame", col)}`
		);
		gameData.guideMessageID = guideMessage?.messageID;

		message.reply({
			attachment: gameData.imageStream
		}, (err, info) => {
			if (err || !info?.messageID || !global.GoatBot?.onReply) return;
			global.GoatBot.onReply.set(info.messageID, {
				commandName,
				messageID: info.messageID,
				author: event.senderID,
				gameData
			});
		});
	},

	onReply: async ({ message, Reply, event, getLang, commandName, globalData }) => {
		const { gameData: oldGameData } = Reply;
		if (!oldGameData) return;
		if (String(event.senderID) != String(Reply.author) && oldGameData.mode == "single")
			return;

		const numbers = (event.body || "")
			.split("")
			.map(item => item.trim())
			.filter(item => item != "" && !isNaN(item));

		if (numbers.length != oldGameData.col)
			return message.reply(getLang("invalidNumbers", oldGameData.col));

		if (global.GoatBot?.onReply) {
			global.GoatBot.onReply.delete(Reply.messageID);
		}

		oldGameData.numbers = numbers;
		const gameData = guessNumberGame(oldGameData);

		if (gameData.isWin == null) {
			message.reply({
				attachment: gameData.imageStream
			}, (err, info) => {
				if (Reply.messageID) {
					message.unsend(Reply.messageID);
				}
				if (!err && info?.messageID && global.GoatBot?.onReply) {
					global.GoatBot.onReply.set(info.messageID, {
						commandName,
						messageID: info.messageID,
						author: event.senderID,
						gameData
					});
				}
			});
		}
		else {
			const rankGuessNumber = await globalData.get("rankGuessNumber", "data", []);
			const rewardPoint = rows.find(item => item.col == gameData.col)?.rewardPoint || 0;
			const triesUsed = Math.max(1, gameData.tryNumber - 1);
			const messageText = gameData.isWin
				? getLang("win", gameData.answer, triesUsed, rewardPoint)
				: getLang("loss", gameData.answer);

			if (oldGameData.guideMessageID) {
				message.unsend(oldGameData.guideMessageID);
			}
			if (Reply.messageID) {
				message.unsend(Reply.messageID);
			}

			message.reply({
				body: messageText,
				attachment: gameData.imageStream
			});

			const userIndex = rankGuessNumber.findIndex(item => String(item.id) == String(event.senderID));
			const nowTs = parseInt(getTime("x"), 10) || Date.now();
			const elapsed = Math.max(0, nowTs - (Number(oldGameData.timeStart) || nowTs));
			const data = {
				tryNumber: triesUsed,
				timeSuccess: elapsed,
				date: getTime(),
				col: gameData.col
			};

			if (gameData.isWin === true) {
				if (userIndex == -1) {
					rankGuessNumber.push({
						id: event.senderID,
						wins: [data],
						losses: [],
						points: rewardPoint
					});
				}
				else {
					rankGuessNumber[userIndex].wins = rankGuessNumber[userIndex].wins || [];
					rankGuessNumber[userIndex].wins.push(data);
					rankGuessNumber[userIndex].points = (rankGuessNumber[userIndex].points || 0) + rewardPoint;
				}
			}
			else {
				delete data.tryNumber;
				if (userIndex == -1) {
					rankGuessNumber.push({
						id: event.senderID,
						wins: [],
						losses: [data],
						points: 0
					});
				}
				else {
					rankGuessNumber[userIndex].losses = rankGuessNumber[userIndex].losses || [];
					rankGuessNumber[userIndex].losses.push(data);
				}
			}

			await globalData.set("rankGuessNumber", rankGuessNumber, "data");
		}
	}
};

function wrapTextGetHeight(ctx, text, maxWidth, lineHeight, margin = 0) {
	const lines = text.split("\n");
	let height = 0;
	let count = 0;
	for (let i = 0; i < lines.length; i++) {
		let line = "";
		const words = lines[i].split(" ");
		for (let n = 0; n < words.length; n++) {
			const textLine = line + words[n] + " ";
			const textWidth = ctx.measureText(textLine).width;
			if (textWidth > maxWidth && n > 0) {
				line = words[n] + " ";
				height += lineHeight;
				count++;
			}
			else {
				line = textLine;
			}
		}
		height += lineHeight;
		count++;
	}
	return height + margin * count;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
	const yStart = y;
	const lines = text.split("\n");
	for (let i = 0; i < lines.length; i++) {
		let line = "";
		const words = lines[i].split(" ");
		for (let n = 0; n < words.length; n++) {
			const textLine = line + words[n] + " ";
			const metrics = ctx.measureText(textLine);
			const textWidth = metrics.width;
			if (textWidth > maxWidth && n > 0) {
				ctx.fillText(line, x, y);
				line = words[n] + " ";
				y += lineHeight;
			}
			else {
				line = textLine;
			}
		}
		ctx.fillText(line, x, y);
		y += lineHeight;
	}
	return y - yStart;
}

function drawBorderSquareRadius(ctx, x, y, width, height, radius = 5, lineWidth = 1, strokeStyle = "#000", fill) {
	ctx.save();
	ctx.beginPath();
	ctx.moveTo(x + radius, y);
	ctx.lineTo(x + width - radius, y);
	ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
	ctx.lineTo(x + width, y + height - radius);
	ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
	ctx.lineTo(x + radius, y + height);
	ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
	ctx.lineTo(x, y + radius);
	ctx.quadraticCurveTo(x, y, x + radius, y);
	ctx.closePath();
	if (fill) {
		ctx.fillStyle = strokeStyle;
		ctx.fill();
	}
	else {
		ctx.strokeStyle = strokeStyle;
		ctx.lineWidth = lineWidth;
		ctx.stroke();
	}
	ctx.restore();
}

function drawWrappedText(ctx, text, startY, wrapWidth, lineHeight, boldFirstLine, margin, marginText) {
	const splitText = text.split("\n");
	let y = startY;
	for (let i = 0; i < splitText.length; i++) {
		if (i === 0 && boldFirstLine)
			ctx.font = `bold ${ctx.font}`;
		else
			ctx.font = ctx.font.replace("bold ", "");
		const height = wrapText(ctx, splitText[i], margin / 2, y, wrapWidth, lineHeight);
		y += height + marginText;
	}
	return y;
}

function getPositionOfSquare(x, y, sizeOfOneSquare, distance, marginX, marginY, lineWidth, heightGameName) {
	const xOutSide = marginX + x * (sizeOfOneSquare + distance) + lineWidth / 2;
	const yOutSide = marginY + y * (sizeOfOneSquare + distance) + lineWidth / 2 + heightGameName;
	const xInSide = xOutSide + lineWidth;
	const yInSide = yOutSide + lineWidth;

	return {
		xOutSide,
		yOutSide,
		xInSide,
		yInSide
	};
}

function guessNumberGame(options) {
	let { numbers, ctx, canvas, tryNumber, row, ctxNumbers, canvasNumbers, ctxHightLight, canvasHightLight } = options;
	const { col, answer, gameName, gameGuide, gameNote } = options;
	tryNumber--;
	if (Array.isArray(numbers))
		numbers = numbers.map(item => item.toString().trim());
	if (typeof numbers == "string")
		numbers = numbers.split("").map(item => item.trim());

	if (numbers.length)
		options.allGuesss ? options.allGuesss.push(numbers) : options.allGuesss = [numbers];

	row = row || 10;

	const heightGameName = 40;
	const yGameName = 150;
	const sizeOfOneSquare = 100;
	const lineWidth = 6;
	const radius = 10;
	const distance = 10;
	const marginX = 150;
	const marginY = 100;
	const backgroundColor = "#F0F2F5";

	const fontGameGuide = '35px "Arial"';
	const fontGameName = 'bold 50px "Arial"';
	const fontNumbers = 'bold 60px "Arial"';
	const fontSuggest = 'bold 40px "Arial"';
	const fontResultWin = 'bold 150px "Times New Roman"';
	const fontResultLose = 'bold 150px "Arial"';
	const marginText = 2.9;
	const lineHeightGuideText = 38;

	if (!ctx && !canvas) {
		const xCanvas = col * sizeOfOneSquare + (col - 1) * distance + marginX * 2;
		canvas = createCanvas(1, 1);
		ctx = canvas.getContext("2d");
		ctx.font = fontGameGuide;

		const heightGameGuide = wrapTextGetHeight(ctx, gameGuide, xCanvas - marginX, lineHeightGuideText, marginText);
		const heightGameNote = wrapTextGetHeight(ctx, gameNote, xCanvas - marginX, lineHeightGuideText, marginText);
		const marginGuideNote = 10;

		canvas = createCanvas(
			col * sizeOfOneSquare + (col - 1) * distance + marginX * 2,
			heightGameName + row * sizeOfOneSquare + (row - 1) * distance + marginY * 2 + heightGameGuide + heightGameNote + marginGuideNote
		);
		ctx = canvas.getContext("2d");
		ctx.fillStyle = backgroundColor;
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		ctx.font = fontGameName;
		ctx.fillStyle = "#404040";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(gameName, canvas.width / 2, yGameName / 2);

		ctx.font = fontGameGuide;
		ctx.fillStyle = "#404040";
		ctx.textAlign = "left";
		const yGuide = heightGameName + marginY / 2 + row * (sizeOfOneSquare + distance) + marginY / 2 + lineHeightGuideText * 2;

		const yNote = drawWrappedText(ctx, gameGuide, yGuide, canvas.width - marginX, lineHeightGuideText, true, marginX, marginText);
		drawWrappedText(ctx, gameNote, yNote + 10, canvas.width - marginX, lineHeightGuideText, true, marginX, marginText);

		for (let i = 0; i < col; i++) {
			for (let j = 0; j < row; j++) {
				const { xOutSide, yOutSide, xInSide, yInSide } = getPositionOfSquare(i, j, sizeOfOneSquare, distance, marginX, marginY, lineWidth, heightGameName);
				drawBorderSquareRadius(
					ctx,
					xOutSide,
					yOutSide,
					sizeOfOneSquare,
					sizeOfOneSquare,
					radius,
					lineWidth,
					"#919191",
					true
				);

				drawBorderSquareRadius(
					ctx,
					xInSide,
					yInSide,
					sizeOfOneSquare - lineWidth * 2,
					sizeOfOneSquare - lineWidth * 2,
					radius / 2,
					lineWidth,
					backgroundColor,
					true
				);
			}
		}
	}

	if (!canvasHightLight) {
		canvasHightLight = createCanvas(canvas.width, canvas.height);
		ctxHightLight = canvasHightLight.getContext("2d");
		canvasNumbers = createCanvas(canvas.width, canvas.height);
		ctxNumbers = canvasNumbers.getContext("2d");
	}

	let isWin = null;
	if (numbers.length) {
		ctxNumbers.font = fontNumbers;
		ctxNumbers.fillStyle = "#f0f0f0";
		ctxNumbers.textAlign = "center";
		ctxNumbers.textBaseline = "middle";
		for (let i = 0; i < col; i++) {
			const { xOutSide, yOutSide, xInSide, yInSide } = getPositionOfSquare(i, tryNumber, sizeOfOneSquare, distance, marginX, marginY, lineWidth, heightGameName);
			drawBorderSquareRadius(
				ctx,
				xInSide,
				yInSide,
				sizeOfOneSquare - lineWidth * 2,
				sizeOfOneSquare - lineWidth * 2,
				radius / 2,
				lineWidth,
				"#a3a3a3",
				true
			);
			const x = xOutSide + sizeOfOneSquare / 2;
			const y = yOutSide + sizeOfOneSquare / 2;
			ctxNumbers.fillText(numbers[i], x, y);

			if (
				answer.includes(numbers[i])
				|| numbers[i] === answer[i]
			) {
				drawBorderSquareRadius(
					ctxHightLight,
					xOutSide,
					yOutSide,
					sizeOfOneSquare,
					sizeOfOneSquare,
					radius,
					lineWidth,
					numbers[i] == answer[i] ? "#417642" : "#A48502",
					true
				);
				drawBorderSquareRadius(
					ctxHightLight,
					xInSide,
					yInSide,
					sizeOfOneSquare - lineWidth * 2,
					sizeOfOneSquare - lineWidth * 2,
					radius / 2,
					lineWidth,
					numbers[i] == answer[i] ? "#57AC58" : "#E9BE00",
					true
				);
			}
		}

		let numberRight = 0;
		let numberRightPosition = 0;
		answer.split("").forEach((item, index) => {
			if (numbers.includes(item))
				numberRight++;
			if (item == numbers[index])
				numberRightPosition++;
		});

		ctx.font = fontSuggest;
		ctx.fillText(numberRight, marginX / 2, marginY + sizeOfOneSquare / 2 + heightGameName + tryNumber * (sizeOfOneSquare + distance));
		ctx.fillText(numberRightPosition, marginX + col * sizeOfOneSquare + distance * (col - 1) + marginX / 2, marginY + sizeOfOneSquare / 2 + heightGameName + tryNumber * (sizeOfOneSquare + distance));

		if (
			(numberRight == answer.length && numberRightPosition == answer.length)
			|| tryNumber + 1 == row
		) {
			isWin = numberRight == answer.length && numberRightPosition == answer.length;
			ctx.save();
			ctx.drawImage(canvasHightLight, 0, 0);
			ctx.drawImage(canvasNumbers, 0, 0);

			ctx.font = isWin ? fontResultWin : fontResultLose;
			ctx.fillStyle = isWin ? "#005900" : "#590000";
			ctx.globalAlpha = 0.4;
			ctx.translate(canvas.width / 2, marginY + heightGameName + (row * (sizeOfOneSquare + distance)) / 2);
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.rotate((-45 * Math.PI) / 180);
			ctx.fillText(isWin ? "YOU WIN" : answer.split("").join(" "), 0, 0);
			ctx.restore();
		}
		else {
			ctx.drawImage(canvasNumbers, 0, 0);
		}
	}

	tryNumber++;

	const imageStream = canvas.createPNGStream();
	imageStream.path = `guessNumber${Date.now()}.png`;

	return {
		...options,
		imageStream,
		ctx,
		canvas,
		tryNumber: tryNumber + 1,
		isWin,
		ctxHightLight,
		canvasHightLight,
		ctxNumbers,
		canvasNumbers
	};
}
