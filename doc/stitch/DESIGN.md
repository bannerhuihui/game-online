---
name: Vibrant Play
colors:
  surface: '#f9f9ff'
  surface-dim: '#d4daeb'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f3ff'
  surface-container: '#e8eeff'
  surface-container-high: '#e2e8f9'
  surface-container-highest: '#dde2f3'
  on-surface: '#161c28'
  on-surface-variant: '#4d4732'
  inverse-surface: '#2a303d'
  inverse-on-surface: '#ecf0ff'
  outline: '#7e775f'
  outline-variant: '#d0c6ab'
  surface-tint: '#705d00'
  primary: '#705d00'
  on-primary: '#ffffff'
  primary-container: '#ffd700'
  on-primary-container: '#705e00'
  inverse-primary: '#e9c400'
  secondary: '#4d6265'
  on-secondary: '#ffffff'
  secondary-container: '#d0e7ea'
  on-secondary-container: '#53686b'
  tertiary: '#006e1c'
  on-tertiary: '#ffffff'
  tertiary-container: '#8bf088'
  on-tertiary-container: '#006e1c'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffe16d'
  primary-fixed-dim: '#e9c400'
  on-primary-fixed: '#221b00'
  on-primary-fixed-variant: '#544600'
  secondary-fixed: '#d0e7ea'
  secondary-fixed-dim: '#b4cbce'
  on-secondary-fixed: '#091f21'
  on-secondary-fixed-variant: '#364a4d'
  tertiary-fixed: '#94f990'
  tertiary-fixed-dim: '#78dc77'
  on-tertiary-fixed: '#002204'
  on-tertiary-fixed-variant: '#005313'
  background: '#f9f9ff'
  on-background: '#161c28'
  surface-variant: '#dde2f3'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 26px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-padding: 20px
  gutter: 12px
---

## Brand & Style

The design system is engineered for a high-engagement Mini-Game platform, prioritizing an atmosphere of joy, accessibility, and instant playability. The target audience spans casual gamers seeking quick "snackable" entertainment, requiring an interface that feels like a toy—tactile, responsive, and friendly.

The aesthetic direction is **Modern Playful**. It combines the clean structure of modern SaaS with the high-energy vibrance of mobile gaming. We utilize a soft-touch approach: generous rounded corners, flat vector illustrations with subtle depth, and a color palette that feels "sunny" and optimistic. The goal is to reduce cognitive load and maximize "fun" through a UI that feels soft to the touch and rewarding to interact with.

## Colors

The palette is anchored by a high-visibility **Bright Yellow** (#FFD700), reserved exclusively for primary calls to action and "Start Game" moments to ensure maximum conversion. 

- **Backgrounds:** We use a **Soft Sky Blue** (#E0F7FA) as the primary canvas color. This reduces eye strain compared to pure white while maintaining a "fresh" and outdoor feel.
- **Success Actions:** **Mint Green** (#4CAF50) is used for rewards, level completions, and positive confirmations.
- **Accents:** A secondary **Accent Orange** is used for sale badges or limited-time events to complement the yellow without blending in.
- **Neutrals:** Typography uses a deep charcoal (#2F3542) rather than pure black to maintain a softer, premium feel.

## Typography

This design system utilizes **Plus Jakarta Sans** for headlines to leverage its soft, geometric curves which align with the "rounded" brand personality. For body text and labels, **Be Vietnam Pro** provides exceptional legibility at smaller scales while maintaining a contemporary, friendly tone.

All type is set with slightly tighter letter-spacing for headlines to create a "punchy" impact, while body text remains open for readability. We avoid thin font weights; the minimum weight used for body text is 400, ensuring all information is easily digestible on high-brightness mobile screens.

## Layout & Spacing

The layout is optimized for **Mobile Portrait** (vertical) orientation. We follow a 4px baseline grid to ensure consistent rhythm.

- **Margins:** Screens utilize a standard 20px "Safe Zone" on the left and right edges to prevent thumbs from obscuring content.
- **Touch Targets:** No interactive element (button, toggle, or link) should have a height less than 48px.
- **Spacing Rhythm:** Use 24px (lg) between distinct sections and 16px (md) between related elements within a card.
- **Grid:** A simple 2-column or 1-column layout is preferred for game discovery feeds to maintain large, tappable card areas.

## Elevation & Depth

Depth in this design system is achieved through **Soft Tonal Layering** and **Gentle Shadows**. We avoid harsh black shadows. Instead, we use shadows tinted with the background color (e.g., a soft blue-tinted shadow) to maintain the vibrant look.

- **Level 0 (Background):** The Sky Blue surface.
- **Level 1 (Cards):** Pure white surfaces with a subtle 1px inner stroke in a slightly darker blue to define edges.
- **Level 2 (Interactive):** Floating buttons and active game cards use a "Soft Drop" shadow: `0px 8px 16px rgba(47, 53, 66, 0.08)`.
- **Level 3 (Modals/Pop-ups):** High-contrast depth using a semi-transparent backdrop blur (10px) to focus the user on the reward or notification.

## Shapes

The shape language is defined by **Extreme Roundedness**. Every corner should feel safe and inviting.

- **Buttons & Chips:** Use a full pill-shape (radius: 100px) or a minimum of 20px.
- **Containers & Cards:** Use a 24px corner radius to create a "bubble" container effect.
- **Inner Elements:** Elements inside a card (like a thumbnail or sub-button) should use a 12px radius to maintain nested visual harmony.
- **Icons:** Icons should feature rounded caps and corners; sharp points are strictly prohibited.

## Components

### Buttons
Primary buttons use the Bright Yellow base with a subtle 2px bottom "border" in a darker gold shade to create a 3D "pressable" effect without full skeuomorphism. The label is bold and centered.

### Cards
Game cards are the core of the discovery experience. They feature a white background, a large rounded thumbnail, and a "Play" button anchored to the bottom right. The elevation is low (Level 1) until hovered/touched, where it lifts slightly (Level 2).

### Chips (Game Tags)
Used for genres (e.g., "Puzzle", "Action"). These are small, pill-shaped elements with a semi-transparent white background and deep blue text, placed over game thumbnails.

### Input Fields
Search bars and text inputs use a 24px radius and a soft blue border. On focus, the border transitions to the primary yellow.

### Progress Bars
Used for loading or level XP. These are thick (12px height), pill-shaped tracks with a Mint Green fill and a lighter mint background.

### Success States (Modals)
When a user wins, a modal appears with a star-burst background pattern. The primary action is a large yellow "Collect" button, and secondary actions are outlined pill buttons.