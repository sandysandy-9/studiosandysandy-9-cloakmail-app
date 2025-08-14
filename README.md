# CloakMail

CloakMail is a modern, privacy-focused application that allows you to generate temporary email addresses on the fly. Built with Next.js and powered by Genkit, it features real-time email reception and an intelligent AI-powered phishing detection system to keep you safe from malicious emails.

## ✨ Features

- **Temporary Email Generation**: Instantly create disposable email addresses that expire after a set time.
- **Real-Time Inbox**: Receive emails in your temporary inbox without needing to refresh the page.
- **AI-Powered Phishing Detection**: Automatically scans incoming emails for phishing attempts, providing a safety score and a detailed analysis.
- **Sleek & Modern UI**: A beautiful and responsive interface built with ShadCN UI and Tailwind CSS, featuring a cool violet theme.
- **Copy to Clipboard**: Easily copy the generated email address with a single click.

## 🚀 Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (with App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [ShadCN UI](https://ui.shadcn.com/)
- **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit)
- **Deployment**: [Firebase App Hosting](https://firebase.google.com/docs/app-hosting)

## ⚙️ Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

Make sure you have Node.js and npm installed on your machine.
- Node.js (v18 or later recommended)
- npm

### Installation

1. Clone the repository:
   ```sh
   git clone https://github.com/your-username/cloakmail-app.git
   ```
2. Navigate to the project directory:
   ```sh
   cd cloakmail-app
   ```
3. Install NPM packages:
   ```sh
   npm install
   ```

### Running the Application

To start the development server, run:
```sh
npm run dev
```
Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## ☁️ Deployment

This application is configured for easy deployment with **Firebase App Hosting**. The `apphosting.yaml` file contains the necessary configuration. Once you have connected your GitHub repository, you can set up a deployment pipeline through the Firebase console.

## 🤖 AI Functionality

The core AI feature is the phishing detection system located in `src/ai/flows/detect-phishing.ts`. It uses a Genkit flow to:
1.  Receive the email content.
2.  Pass the content to a Gemini model with a specialized prompt.
3.  Analyze the email for common red flags (e.g., suspicious links, urgent language, sender anomalies).
4.  Return a JSON object with a boolean `isPhishing` flag, a confidence score, and a detailed reason for its classification.
