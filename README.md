# BahaWatch — Community Flood Early Warning (Innovation Project)

A pitch website for a low-cost IoT flood-alert system for river barangays. Solar-powered sensors measure the river level and rainfall, and residents get SMS alerts that work on basic phones.

**Type:** Innovation project · Website (HTML, CSS, JavaScript + Canvas)
**Connects to:** SDG 11 Sustainable Cities and Communities, SDG 13 Climate Action

## Sections
- **Problem:** why city-wide warnings come too late for each street
- **Solution:** Sense → Send (LoRa) → Predict → Alert (SMS)
- **Live demo:** move the rainfall slider to see a simulated river-level chart. The alert level changes (Normal → Watch → Warning → Evacuate), it shows the time left before the water reaches the danger line, and it previews the SMS
- **Business model:** who pays, how it earns money, partners, and the cost of each sensor node (about ₱4,800)
- **Roadmap:** from a campus prototype to an LGU rollout

## Run it
Open `index.html` in a browser.

## Hardware idea (for a real prototype)
ESP32 + LoRa SX1276, waterproof ultrasonic sensor (JSN-SR04T), tipping-bucket rain gauge, 10W solar panel, 18650 battery pack.

---
Student concept by John Francis, BSCE, Liceo de Cagayan University. The demo data is simulated. This is not an official warning system.
