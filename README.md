# Sahi Daam Connect

Build a modern, responsive, mobile-first PWA prototype called:

SAHI DAAM

Tagline: "Har Fasal, Sahi Daam"

SAHI DAAM is an AI-powered smart agricultural procurement platform designed for Indian farmers. The main goal is to reduce waiting time and congestion at procurement centres and provide farmers with transparent information about slots, live queues, crop prices, procurement progress and payments.

IMPORTANT DESIGN DIRECTION:

- This is NOT a typical government portal.

- Make it extremely simple and farmer-friendly.

- Mobile-first design.

- Use light, clean and trustworthy colors.

- Use soft green, cream/off-white and subtle earthy tones.

- Large buttons, large readable text and clear icons.

- Minimal typing.

- Use cards with rounded corners.

- Avoid complicated tables on the farmer interface.

- Use visual progress indicators.

- Support Marathi, Hindi and English.

- Every important action should be understandable through icons + text.

- Add a prominent floating microphone button for the multilingual voice assistant.

- Make the UI look like a polished real startup product suitable for a Smart India Hackathon prototype.

TECH STACK:

- React + TypeScript

- Tailwind CSS

- shadcn/ui

- React Router

- Recharts for analytics

- Lucide icons

- PWA-ready structure

- Use mock/demo data for the prototype

- Structure the code so backend APIs can be connected later.

CREATE 3 MAIN INTERFACES:

1. FARMER APP

2. PROCUREMENT CENTRE ADMIN DASHBOARD

3. GOVERNMENT / DISTRICT DASHBOARD

-----------------------------------

1. FARMER APP

-----------------------------------

Create a mobile-first farmer application.

LOGIN / REGISTRATION:

Create a simple login screen:

SAHI DAAM

"Har Fasal, Sahi Daam"

Options:

- Mobile Number

- OTP Login

- New Farmer Registration

Registration fields:

- Farmer Name

- Mobile Number

- Village

- District

- State

- Crop

- Land Area

- Preferred Procurement Centre

- Vehicle Type

Allow multiple crops:

- Rice

- Cotton

- Soybean

- Wheat

- Maize

- Pulses

- Other

After login show:

FARMER DASHBOARD

Greeting:

"Namaskar, Ramesh"

Show a large "Today's Procurement Journey" card.

Today's Slot:

10:30 AM

Token:

#47

Currently Serving:

#38

Your Position:

9

Estimated Waiting:

52 min

Centre:

Shree Krushi Procurement Centre

Status:

Open

Add a large button:

"View My Journey"

Add quick action cards:

Book Slot

My Token

Live Queue

Crop Prices

Payment

My Crops

At the bottom navigation:

Home

Booking

Queue

Prices

Profile

-----------------------------------

2. SMART SLOT BOOKING

-----------------------------------

Create a smart booking flow.

Step 1:

Select Crop

Step 2:

Enter Quantity

Example:

Soybean

18 Quintals

Step 3:

Select Vehicle

Tractor Trolley

Step 4:

Select nearby procurement centre.

Instead of simply showing available slots, show:

"AI Recommended Slot"

11:30 AM

Expected Waiting:

20 min

Centre Load:

LOW

Reason:

"Based on your crop quantity, current queue and centre capacity."

Show alternative slots below:

10:00 AM

12:30 PM

2:30 PM

Each slot should show expected waiting time.

Button:

"Confirm Recommended Slot"

After booking:

"Booking Confirmed"

Generate:

Token #47

Date

Time

Centre

Estimated Waiting

Create a digital ticket-style token card.

-----------------------------------

3. LIVE QUEUE

-----------------------------------

This should be one of the strongest screens.

Create a visually attractive live queue screen.

Top:

LIVE PROCUREMENT QUEUE

Currently Serving:

#38

Your Token:

#47

Your Position:

9

Estimated Waiting:

52 minutes

Show a vertical queue:

#38

Currently Serving

#39

Processing

#40

Waiting

#41

Waiting

...

#47

YOU

Highlight the farmer's token clearly.

Add live status:

"Queue is moving normally"

Create a smart arrival section:

"Not time to leave yet"

Then when token approaches:

"Your turn is approaching"

"Please reach the procurement centre within 20 minutes."

Add simulated live updates so the prototype feels real.

-----------------------------------

4. SMART ARRIVAL ALERT

-----------------------------------

Create a notification card:

"Your turn is approaching"

Token:

#47

Current:

#43

Estimated time:

20 minutes

Message:

"Please start your journey to the procurement centre."

Button:

"Navigate to Centre"

Also show:

Centre distance:

4.2 km

-----------------------------------

5. GPS CHECK-IN

-----------------------------------

Create a screen:

PROCUREMENT CENTRE CHECK-IN

Show a simple map-style visual.

Distance from centre:

1.2 km

Status:

"Check-in Available"

Button:

"Check In"

After clicking:

"Check-in Successful"

Token:

#47

Status:

ACTIVE

Explain:

"Your token has been activated because you are near the procurement centre."

Use mock GPS data for prototype.

-----------------------------------

6. MULTILINGUAL VOICE ASSISTANT

-----------------------------------

Add a floating microphone button on every farmer screen.

Use a large circular microphone button.

Text:

"Ask by Voice"

Supported languages:

Marathi

Hindi

English

When clicked, open a voice assistant panel.

Example:

Farmer:

"माझा नंबर किती आहे?"

Assistant:

"तुमचा टोकन क्रमांक ४७ आहे. सध्या ३८ क्रमांक सुरू आहे."

Other example questions:

"Mera slot kab hai?"

"Mere paise aaye kya?"

"Soybean ka current price kya hai?"

"Nearest procurement centre kaunsa hai?"

"Mera waiting time kitna hai?"

For prototype, simulate speech interaction with predefined queries and responses.

Make this feature visually impressive but simple.

-----------------------------------

7. CURRENT CROP PRICES

-----------------------------------

Create a "Crop Prices" screen.

Title:

"आजचे बाजार भाव"

Show crop cards:

Rice

₹3,250 / Quintal

↑ 2.1%

Cotton

₹7,200 / Quintal

↑ 1.4%

Soybean

₹5,250 / Quintal

↓ 0.8%

Wheat

₹2,450 / Quintal

Maize

₹2,150 / Quintal

Allow filter by:

Crop

District

Market

Create a simple price trend chart using Recharts.

Clearly label prototype values as:

"Demo Market Data"

Do not claim demo values are real-time government prices.

-----------------------------------

8. PROCUREMENT & PAYMENT TRACKING

-----------------------------------

Create "My Procurement Journey".

Show a vertical timeline:

Crop Delivered

✓

Weight Verified

✓

Quality Checked

✓

Procurement Approved

✓

Payment Generated

✓

Bank Transfer

Processing

Show:

Crop:

Soybean

Quantity:

18 Quintals

Total Amount:

₹94,500

Payment Status:

Processing

Show a clear visual progress bar.

If payment is delayed, show:

"Payment delayed at Bank Transfer stage"

-----------------------------------

9. TODAY'S JOURNEY

-----------------------------------

Create a visually attractive journey screen.

Title:

"Today's Journey"

Timeline:

Slot Booked

↓

Travel to Centre

↓

GPS Check-in

↓

Queue

↓

Crop Weighed

↓

Quality Check

↓

Procurement

↓

Payment

Use icons and progress states.

This should feel like tracking a delivery/order, but for agricultural procurement.

-----------------------------------

10. PROCUREMENT CENTRE RECOMMENDATION

-----------------------------------

Create:

"Find Best Centre"

Show nearby centres:

Centre A

Distance: 2.8 km

Queue: 24

Expected Wait: 45 min

Load: HIGH

Centre B

Distance: 4.2 km

Queue: 7

Expected Wait: 18 min

Load: LOW

Centre C

Distance: 6.1 km

Queue: 15

Expected Wait: 31 min

Load: MEDIUM

Highlight:

"AI Recommended"

Centre B

Reason:

"Lower queue and shorter expected waiting time."

-----------------------------------

11. EMERGENCY RE-ROUTING

-----------------------------------

Create an alert screen.

Example:

"Centre A Temporarily Unavailable"

Reason:

"Weighing machine maintenance"

Affected booking:

Token #47

Recommended alternative:

Centre B

Distance: 4.2 km

Queue: 7

Expected Wait: 24 min

Buttons:

"Move to Centre B"

"View Other Centres"

-----------------------------------

12. GOVERNMENT AGRICULTURAL STORE

-----------------------------------

Create a section:

"Government Agricultural Store"

This is a catalogue of government-approved agricultural inputs.

Categories:

Seeds

Fertilizers

Pesticides

Crop Protection

Farm Equipment

Product cards should show:

Product name

Category

Suitable crops

Basic usage information

Availability

Government/approved label

IMPORTANT:

Do not provide unsafe pesticide dosage instructions.

This prototype should only show product information and official/verified references.

-----------------------------------

13. ADMIN / PROCUREMENT CENTRE DASHBOARD

-----------------------------------

Create a desktop dashboard.

Header:

SAHI DAAM

Procurement Centre Admin

Show:

Registered Farmers

186

Today's Bookings

94

Checked In

61

Completed

38

Waiting

23

Average Processing Time

17 min

LIVE QUEUE

Currently Serving:

#38

Next:

#39

Waiting:

#40 #41 #42 #43 #44 #45 #46 #47

Admin actions:

Call Next Farmer

Check-in Farmer

Skip Token

Reschedule

Close Slot

Create a queue management table.

-----------------------------------

14. ADMIN PROCUREMENT PROCESS

-----------------------------------

When admin opens a farmer:

Farmer:

Ramesh Patil

Token:

#47

Crop:

Soybean

Quantity:

18 Quintals

Vehicle:

Tractor

Actions:

Mark Arrived

Record Weight

Quality Check

Approve Procurement

Generate Payment

Create a step-by-step procurement form.

-----------------------------------

15. AI CONGESTION PREDICTION

-----------------------------------

Create a prominent AI card:

AI CONGESTION FORECAST

Centre A

11 AM – 1 PM

Expected Farmers:

42

Centre Capacity:

25

Predicted Load:

168%

Expected Waiting:

1 hr 35 min

Status:

HIGH CONGESTION

AI Recommendation:

"Shift 12 farmers to Centre B."

Centre B:

Queue 7

Expected Wait 24 min

Add a small chart showing predicted queue growth.

-----------------------------------

16. GOVERNMENT / DISTRICT COMMAND DASHBOARD

-----------------------------------

Create a desktop government monitoring dashboard.

Title:

DISTRICT PROCUREMENT COMMAND CENTRE

Show map with procurement centres.

Centre A

GREEN

Queue: 8

Load: 60%

Centre B

YELLOW

Queue: 34

Load: 105%

Centre C

RED

Queue: 67

Load: 180%

Show district statistics:

Total Farmers

Total Centres

Today's Procurement

Pending Payments

Average Waiting Time

Centre Utilization

Add charts:

Crop-wise Procurement

Centre-wise Load

Daily Farmer Arrivals

Payment Delays

Average Waiting Time

Crop distribution:

Soybean

42%

Rice

31%

Cotton

17%

Wheat

10%

-----------------------------------

17. ANALYTICS

-----------------------------------

Use Recharts.

Create:

Daily procurement chart

Weekly farmer arrivals

Crop-wise procurement pie/donut chart

Centre utilization chart

Average waiting time chart

Payment delay chart

Use clean visualizations.

-----------------------------------

18. MULTILINGUAL SUPPORT

-----------------------------------

Add language selector in the header:

मराठी

हिंदी

English

When language changes, navigation and major labels should change.

Examples:

My Token

माझा टोकन

मेरा टोकन

Book Slot

स्लॉट बुक करा

स्लॉट बुक करें

Crop Prices

पिकांचे दर

फसल के दाम

Payment

माझे पैसे

मेरी पेमेंट

Use i18next architecture so translations can be expanded later.

-----------------------------------

19. OFFLINE / LOW-DATA MODE

-----------------------------------

Create an offline indicator.

When offline:

"You're offline"

But allow farmer to access cached:

Token

Slot

Centre Details

Today's Journey

Previous Booking

Show:

"Data will sync automatically when connection returns."

For prototype, simulate online/offline mode.

-----------------------------------

20. DESIGN SYSTEM

-----------------------------------

Use a clean agricultural identity.

Brand:

SAHI DAAM

Tagline:

Har Fasal, Sahi Daam

Visual style:

- Light background

- Soft green primary

- Warm cream/off-white

- Dark green text

- Subtle earthy accent colors

- Rounded cards

- Large touch targets

- Simple icons

- Minimal shadows

- High readability

- Accessible contrast

- Mobile-first

Do NOT make the UI crowded.

Do NOT use excessive gradients.

Do NOT use a dark theme for the farmer app.

The farmer dashboard should be understandable within 5 seconds.

-----------------------------------

21. DEMO DATA

-----------------------------------

Use realistic demo data for:

Farmers

Crops

Bookings

Tokens

Queues

Procurement centres

Prices

Payments

Centre capacity

Use Indian names and Maharashtra locations for the prototype.

Example centres:

Nagpur Procurement Centre

Wardha Procurement Centre

Bhandara Procurement Centre

Amravati Procurement Centre

Example farmer:

Ramesh Patil

Example crops:

Soybean

Cotton

Rice

Wheat

Maize

-----------------------------------

22. IMPORTANT PROTOTYPE BEHAVIOUR

-----------------------------------

Make the prototype interactive.

The following should actually work in the UI:

- Farmer registration

- Login simulation

- Crop selection

- Slot selection

- AI recommended slot

- Booking confirmation

- Token generation

- Live queue simulation

- Smart arrival notification

- GPS check-in simulation

- Crop price filtering

- Procurement journey progress

- Payment status

- Language switching

- Voice assistant demo

- Admin queue management

- Admin procurement status updates

- Government dashboard filters

- Centre congestion display

- Emergency re-routing

Use local/mock state where backend functionality is not available.

Make navigation between all pages functional.

Create a polished SIH-ready prototype rather than a basic CRUD application.

The final product should communicate this message clearly:

"SAHI DAAM does not just help farmers book a procurement slot. It helps them know WHEN to go, WHERE to go, WHAT their crop is worth, WHERE their crop is in the procurement process, and WHEN they can expect their payment."

SAHI DAAM

"Har Fasal, Sahi Daam"

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://sahi-daam-connect.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/67172d68-29d6-4aef-8c4c-ad409a53f67e).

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
