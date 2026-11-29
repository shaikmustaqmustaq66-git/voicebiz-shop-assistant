# VoiceBiz Shop Assistant

Build a modern, mobile-first web application called VoiceBiz.

VoiceBiz is a voice-first business management assistant designed for small shopkeepers in India who struggle to track their daily sales, purchases, and expenses.

Main features:

1. Create a beautiful dashboard with the title VoiceBiz – Your Shop, Your Voice.

2. Display four summary cards: Total Sales, Total Purchases, Total Expenses, Remaining Amount.

3. Add a large microphone button labelled Speak Your Transaction.

4. Allow users to select Telugu, Hindi, English, Tamil, and Kannada.

5. Recognise transaction type (sale, purchase, or expense) and amount from speech.

6. Before saving, show the recognised transaction and amount. Ask the user to confirm or cancel.

7. After confirmation, save the transaction and update the dashboard.

8. Add transaction history showing date, type, amount, and description.

9. Create a daily report showing total sales, purchases, expenses, and remaining amount.

10. Add text-to-speech to explain the daily report.

Technical requirements:

- Make the application functional, not just a static design.

- Use browser voice recognition where supported.

- Provide manual transaction entry fallback if voice recognition is unavailable.

- Use Indian Rupees (₹).

- Save transactions locally so they remain after refreshing the page.

- Do not require paid APIs, secret keys, or external API credentials.

- Use a clean, professional, attractive mobile-friendly design.

- Include error handling and confirmation before saving transactions.

Build the application with working interactions and a simple user experience for non-technical shopkeepers.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4e1868f8-de6d-4a07-84a3-fb989021a99b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
