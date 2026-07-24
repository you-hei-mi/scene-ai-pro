---
version: alpha
name: Scene AI
description: 场景智能统一工作台设计系统。以暖石灰底色、衬线展示字体与单一蓝色强调色为核心， 覆盖主应用 shell、子应用挂载、素材库、图像生成等全部界面。
  支持 light / dark 双主题与 micro-frontend（Layer + iframe）双模式。
colors:
  bg: '#F5F1E8'
  bg-alt: '#EBE4D8'
  text: '#14110F'
  text-soft: '#5F5A54'
  text-faint: '#8D867D'
  panel: rgba(255, 252, 247, 0.78)
  panel-strong: rgba(255, 255, 255, 0.92)
  panel-muted: rgba(241, 234, 223, 0.86)
  border: rgba(20, 17, 15, 0.1)
  border-strong: rgba(20, 17, 15, 0.18)
  accent: '#1557FF'
  accent-strong: '#0A34B8'
  accent-soft: rgba(21, 87, 255, 0.12)
  accent-ring: rgba(21, 87, 255, 0.22)
  success: '#1F7A52'
  warning: '#F59E0B'
  error: '#DC2626'
  dark-bg: '#0E1014'
  dark-bg-alt: '#161A20'
  dark-text: '#F5F3EE'
  dark-text-soft: '#B5B9C2'
  dark-text-faint: '#79808D'
  dark-panel: rgba(20, 24, 31, 0.78)
  dark-panel-strong: rgba(23, 28, 35, 0.92)
  dark-panel-muted: rgba(32, 38, 48, 0.88)
  dark-border: rgba(245, 243, 238, 0.08)
  dark-border-strong: rgba(245, 243, 238, 0.14)
  dark-accent: '#8CB2FF'
  dark-accent-strong: '#D7E3FF'
  dark-accent-soft: rgba(140, 178, 255, 0.14)
  dark-accent-ring: rgba(140, 178, 255, 0.28)
  dark-success: '#63C79A'
  surface: '#faf8ff'
  surface-dim: '#d9d9e6'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f2ff'
  surface-container: '#ededfa'
  surface-container-high: '#e7e7f5'
  surface-container-highest: '#e1e1ef'
  on-surface: '#191b25'
  on-surface-variant: '#434656'
  inverse-surface: '#2e303a'
  inverse-on-surface: '#f0f0fd'
  outline: '#737688'
  outline-variant: '#c3c5d9'
  surface-tint: '#004ced'
  primary: '#0041ce'
  on-primary: '#ffffff'
  primary-container: '#1557ff'
  on-primary-container: '#e7e9ff'
  inverse-primary: '#b7c4ff'
  secondary: '#625d5a'
  on-secondary: '#ffffff'
  secondary-container: '#e6deda'
  on-secondary-container: '#67625f'
  tertiary: '#982900'
  on-tertiary: '#ffffff'
  tertiary-container: '#c23700'
  on-tertiary-container: '#ffe5dd'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001552'
  on-primary-fixed-variant: '#0038b6'
  secondary-fixed: '#e9e1dd'
  secondary-fixed-dim: '#ccc5c1'
  on-secondary-fixed: '#1e1b19'
  on-secondary-fixed-variant: '#4a4643'
  tertiary-fixed: '#ffdbd1'
  tertiary-fixed-dim: '#ffb59f'
  on-tertiary-fixed: '#3a0a00'
  on-tertiary-fixed-variant: '#862300'
  background: '#faf8ff'
  on-background: '#191b25'
  surface-variant: '#e1e1ef'
  bg-warm: '#F5F1E8'
  panel-glass: rgba(255, 252, 247, 0.78)
typography:
  display-xl:
    fontFamily: '''Iowan Old Style'', ''Palatino Linotype'', ''Book Antiqua'', ''URW
      Palladio L'', serif'
    fontSize: 4.5rem
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: -0.03em
  display-lg:
    fontFamily: '''Iowan Old Style'', ''Palatino Linotype'', ''Book Antiqua'', ''URW
      Palladio L'', serif'
    fontSize: 3rem
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: -0.03em
  display-md:
    fontFamily: '''Iowan Old Style'', ''Palatino Linotype'', ''Book Antiqua'', ''URW
      Palladio L'', serif'
    fontSize: 2rem
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.025em
  display-sm:
    fontFamily: '''Iowan Old Style'', ''Palatino Linotype'', ''Book Antiqua'', ''URW
      Palladio L'', serif'
    fontSize: 1.25rem
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.025em
  body-lg:
    fontFamily: '''Segoe UI Variable Text'', ''SF Pro Text'', ''Segoe UI'', sans-serif'
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.72
  body-md:
    fontFamily: '''Segoe UI Variable Text'', ''SF Pro Text'', ''Segoe UI'', sans-serif'
    fontSize: 0.95rem
    fontWeight: 400
    lineHeight: 1.65
  body-sm:
    fontFamily: '''Segoe UI Variable Text'', ''SF Pro Text'', ''Segoe UI'', sans-serif'
    fontSize: 0.86rem
    fontWeight: 400
    lineHeight: 1.6
  label-lg:
    fontFamily: '''Segoe UI Variable Text'', ''SF Pro Text'', ''Segoe UI'', sans-serif'
    fontSize: 0.98rem
    fontWeight: 600
    lineHeight: 1.3
  label-md:
    fontFamily: '''Segoe UI Variable Text'', ''SF Pro Text'', ''Segoe UI'', sans-serif'
    fontSize: 0.92rem
    fontWeight: 600
    lineHeight: 1.3
  mono-md:
    fontFamily: '''IBM Plex Mono'', ''Cascadia Mono'', ''Consolas'', monospace'
    fontSize: 0.76rem
    fontWeight: 500
    letterSpacing: 0.08em
  mono-sm:
    fontFamily: '''IBM Plex Mono'', ''Cascadia Mono'', ''Consolas'', monospace'
    fontSize: 0.68rem
    fontWeight: 500
    letterSpacing: 0.18em
rounded:
  none: 0px
  sm: 8px
  md: 16px
  lg: 22px
  xl: 28px
  pill: 999px
  DEFAULT: 0.5rem
  full: 9999px
spacing:
  xs: 0.25rem
  sm: 0.5rem
  md: 0.75rem
  base: 1rem
  lg: 1.25rem
  xl: 1.5rem
  2xl: 2rem
  3xl: 3rem
  sidebar-w: 18.5rem
  sidebar-collapsed-w: 4.5rem
  topbar-h: 5.5rem
  content-pad: 1.25rem
  sidebar-width: 18.5rem
  topbar-height: 5.5rem
components:
  button-cta:
    backgroundColor: '{colors.accent}'
    textColor: '#FFFFFF'
    rounded: '{rounded.pill}'
    padding: 0.95rem
    boxShadow: 0 18px 30px rgba(21, 87, 255, 0.24)
  button-cta-hover:
    transform: translateY(-1px)
  button-secondary:
    backgroundColor: '{colors.panel-muted}'
    textColor: '{colors.text}'
    borderColor: '{colors.border}'
    rounded: '{rounded.pill}'
    padding: 0.95rem
  button-icon:
    width: 2.75rem
    height: 2.75rem
    borderColor: '{colors.border}'
    rounded: '{rounded.pill}'
    backgroundColor: '{colors.panel-muted}'
  nav-item:
    borderColor: transparent
    rounded: 1.15rem
    padding: 0.8rem
    backgroundColor: transparent
  nav-item-hover:
    transform: translateX(2px)
    borderColor: '{colors.border}'
    backgroundColor: '{colors.panel-muted}'
  nav-item-active:
    borderColor: '{colors.accent-ring}'
    backgroundColor: linear-gradient(135deg, {colors.accent-soft}, transparent 58%),
      {colors.panel-strong}
  panel:
    borderColor: '{colors.border}'
    rounded: '{rounded.xl}'
    background: linear-gradient(180deg, {colors.panel-strong}, {colors.panel})
    boxShadow: 0 12px 32px rgba(40, 31, 18, 0.08)
  card:
    borderColor: '{colors.border}'
    rounded: '{rounded.lg}'
    backgroundColor: '{colors.panel-muted}'
    padding: 1.1rem
  card-hover:
    transform: translateY(-2px)
    borderColor: '{colors.accent-ring}'
  sidebar:
    width: '{spacing.sidebar-w}'
    borderColor: '{colors.border}'
    rounded: 30px
    background: linear-gradient(180deg, {colors.panel-strong}, {colors.panel})
    backdropFilter: blur(18px)
  topbar:
    height: '{spacing.topbar-h}'
    borderColor: '{colors.border}'
    rounded: '{rounded.xl}'
    background: linear-gradient(180deg, {colors.panel-strong}, {colors.panel})
    backdropFilter: blur(18px)
  input:
    borderColor: '{colors.border}'
    rounded: 0.55rem
    backgroundColor: rgba(255, 255, 255, 0.58)
  input-focus:
    outline: 2px solid {colors.accent-ring}
    outlineOffset: 2px
  chip:
    borderColor: '{colors.border}'
    rounded: '{rounded.pill}'
    backgroundColor: '{colors.panel-muted}'
    textColor: '{colors.text-soft}'
  chip-accent:
    borderColor: '{colors.accent-ring}'
    backgroundColor: '{colors.accent-soft}'
    textColor: '{colors.accent-strong}'
  toggle:
    width: 3rem
    height: 1.72rem
    rounded: '{rounded.pill}'
    backgroundColor: rgba(120, 129, 145, 0.3)
  toggle-active:
    backgroundColor: '#22A06B'
  asset-card:
    borderColor: '{colors.border}'
    rounded: '{rounded.lg}'
    backgroundColor: '{colors.panel-muted}'
    padding: 0.85rem
  asset-card-selected:
    borderColor: '{colors.accent-ring}'
    boxShadow: 0 0 0 1px {colors.accent-ring}, 0 12px 32px rgba(40, 31, 18, 0.08)
---

