# Weather OS | Weather Intelligence & Forecast Dashboard

A modern, interactive, and responsive weather dashboard built with Vanilla JavaScript, Tailwind CSS v4, and Vite. Powered by the Open-Meteo API, the application provides real-time weather information, hourly forecasts, and a 7-day weather outlook through an interactive map-based interface. Users can explore weather conditions across different locations, search for cities, switch between map styles, and view dynamic weather visualizations that adapt to local weather conditions and time of day.

<p dir="rtl" align="right">
یک داشبورد مدرن، تعاملی و کاملاً واکنش‌گرا برای نمایش اطلاعات آب‌وهوا؛ ساخته‌شده با JavaScript (Vanilla)، Tailwind CSS نسخه ۴ و Vite. این پروژه با استفاده از Open-Meteo API اطلاعات آب‌وهوای فعلی، پیش‌بینی ساعتی و پیش‌بینی هفت‌روزه را از طریق یک رابط کاربری مبتنی بر نقشه تعاملی نمایش می‌دهد. کاربران می‌توانند شرایط آب‌وهوایی مناطق مختلف جهان را بررسی کنند، شهرها را جستجو کنند، سبک نقشه را تغییر دهند و از تصاویر پویای آب‌وهوا متناسب با شرایط جوی و زمان محلی هر منطقه استفاده کنند.
</p>

## Table of Contents

- [Demo](#demo)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Author](#author)

## Demo

[Live Demo](https://ali-mirzaei-dev.github.io/Weather-OS/)

## Features

- **Interactive Weather Map | نقشه تعاملی آب‌وهوا:**

  <p dir="rtl" align="right">
  نقشه تعاملی با استفاده از Leaflet و MapLibre GL پیاده‌سازی شده است. کاربران می‌توانند با کلیک روی نقاط مختلف نقشه، اطلاعات آب‌وهوایی همان منطقه را دریافت کنند. موقعیت انتخاب‌شده نیز روی نقشه مشخص می‌شود.
  </p>

- **Real-Time Weather Data | اطلاعات لحظه‌ای آب‌وهوا:**

  <p dir="rtl" align="right">
  دریافت اطلاعات آب‌وهوایی از طریق Open-Meteo API شامل دمای فعلی، دمای احساسی، رطوبت، نقطه شبنم، سرعت و جهت باد، فشار هوا، میزان بارش و پوشش ابرها.
  </p>

- **Location Search | جستجوی موقعیت مکانی:**

  <p dir="rtl" align="right">
  امکان جستجوی شهرها و موقعیت‌های جغرافیایی با استفاده از Photon API. نتایج جستجو شامل اطلاعات مکانی و مختصات جغرافیایی هستند و با انتخاب هر نتیجه، اطلاعات آب‌وهوایی آن منطقه نمایش داده می‌شود.
  </p>

- **Hourly Forecast | پیش‌بینی ساعتی:**

  <p dir="rtl" align="right">
  نمایش پیش‌بینی ساعتی آب‌وهوا شامل دما، شرایط جوی، احتمال بارش، میزان بارندگی، سرعت باد، شاخص UV و میزان دید افقی.
  </p>

- **7-Day Weather Forecast | پیش‌بینی هفت‌روزه:**

  <p dir="rtl" align="right">
  نمایش پیش‌بینی آب‌وهوا برای هفت روز آینده همراه با دمای حداقل و حداکثر، وضعیت جوی، شاخص UV، زمان طلوع و غروب خورشید و اطلاعات مربوط به بارش و باد.
  </p>

- **Dynamic Weather Visualization | نمایش پویای شرایط آب‌وهوا:**

  <p dir="rtl" align="right">
  نمایش انیمیشن‌های اختصاصی برای شرایط مختلف آب‌وهوا مانند آسمان صاف، نیمه‌ابری، ابری، بارانی، برفی، مه‌آلود و طوفانی. ظاهر آسمان و نمایش خورشید یا ماه نیز بر اساس زمان محلی منطقه انتخاب‌شده تغییر می‌کند.
  </p>

- **Weather Details | جزئیات آب‌وهوایی:**

  <p dir="rtl" align="right">
  نمایش جزئیات تکمیلی آب‌وهوا شامل رطوبت، نقطه شبنم، سرعت و جهت باد، تندباد، فشار هوا، میزان بارش، پوشش ابرها، شاخص UV و میزان دید افقی.
  </p>

- **Multiple Map Styles | سبک‌های مختلف نقشه:**

  <p dir="rtl" align="right">
  امکان تغییر ظاهر نقشه بین سبک‌های مختلف برای ایجاد تجربه بصری متنوع. این قابلیت با استفاده از MapLibre GL و استایل‌های OpenFreeMap پیاده‌سازی شده است.
  </p>

- **Location-Based Time | زمان محلی هر منطقه:**

  <p dir="rtl" align="right">
  نمایش اطلاعات زمانی متناسب با منطقه انتخاب‌شده با استفاده از منطقه زمانی دریافت‌شده از API. وضعیت روز و شب نیز بر اساس زمان محلی همان منطقه تعیین می‌شود.
  </p>

- **Loading States | وضعیت بارگذاری اطلاعات:**

  <p dir="rtl" align="right">
  نمایش وضعیت بارگذاری هنگام دریافت اطلاعات آب‌وهوایی و به‌روزرسانی داده‌ها، همراه با پاک‌سازی مقادیر قبلی برای جلوگیری از نمایش اطلاعات مربوط به موقعیت قبلی.
  </p>

- **Fully Responsive | کاملاً واکنش‌گرا:**

  <p dir="rtl" align="right">
  طراحی واکنش‌گرا با استفاده از breakpointهای Tailwind CSS برای نمایش مناسب در موبایل، تبلت و دسکتاپ.
  </p>

- **Custom Footer | فوتر اختصاصی:**

  <p dir="rtl" align="right">
  فوتر اختصاصی شامل تصویر پروفایل توسعه‌دهنده، عنوان شغلی، ابزارهای استفاده‌شده در پروژه و لینک‌های ارتباطی GitHub، LinkedIn، Instagram و Gmail.
  </p>

## Screenshots

<p align="center">
  <img src="assets/images/Main.png" alt="Weather OS Main Dashboard" width="85%">
</p>

<p align="center">
  <b>Main Dashboard</b>
</p>

<p align="center">
  <img src="assets/images/Forecast.png" alt="Weather Forecast" width="85%">
</p>

<p align="center">
  <b>Weather Forecast</b>
</p>

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Semantic markup and DOM structure |
| Tailwind CSS v4 | Utility-first styling and responsive layouts |
| JavaScript (Vanilla) | API integration, DOM manipulation, dynamic rendering, and interactions |
| Open-Meteo API | Current weather data and weather forecasts |
| Photon API | Location search and reverse geocoding |
| Leaflet | Interactive map and location handling |
| MapLibre GL | Map rendering and custom map styles |
| OpenFreeMap | Map tiles and map styles |
| Vite | Development server and production build |

## Project Structure

```text
Weather-OS/
│
├── assets/
│   ├── Images/
│   │
│   ├── Font/
│   │
│   ├── JavaScript/
│   │   └── main.js
│   │
│   └── StyleSheet/
│       ├── master.css
│       └── output.css
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── .gitignore
```

## Installation

1. Clone the repository:

```bash
git clone https://github.com/ali-mirzaei-dev/Weather-OS.git
```

2. Navigate to the project directory:

```bash
cd Weather-OS
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL provided by Vite in your browser.

## Author

**Ali Mirzaei** – Frontend Developer

- [GitHub](https://github.com/ali-mirzaei-dev)
- [LinkedIn](https://www.linkedin.com/in/ali-mirzaei-dev/)
- [Instagram](https://instagram.com/ali.mirzaei.dev)
- [Email](mailto:ali.mirzaei.kt@gmail.com)
