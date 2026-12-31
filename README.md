![Pritam Dev — Windows tools and device integration](assets/workbench.svg)

## 👋 About me

I'm **Pritam Dev**. I build Windows tools that make my desktop and phone easier to use together.

The bugs I enjoy fixing are the ones you can feel. A mouse click lands a little off after rotating the screen. A dock icon jumps when you change direction. I like tracing those problems back to the code and writing a test that catches them next time.

## 💻 Tech stack

**Languages and scripting**

![C#](assets/stack/csharp.svg) ![Python](assets/stack/python.svg) ![Java](assets/stack/java.svg) ![PowerShell](assets/stack/powershell.svg) ![Windows Batch](assets/stack/batch.svg)

**Frameworks and tools**

![.NET](assets/stack/dotnet.svg) ![WPF](assets/stack/wpf.svg) ![WinForms](assets/stack/forms.svg) ![Win32](assets/stack/win32.svg) ![Git](assets/stack/git.svg)

## 📊 GitHub stats

![Project stats and language breakdown for GlassDock and iPhone Connect](assets/project-stats.svg)

<sub>Based on the published [GlassDock](https://github.com/pritam-2114/GlassDock/tree/0dadd1c) and [iPhone Connect](https://github.com/pritam-2114/iPhone-Connect/tree/661fa98) snapshots. Language percentages include upstream code and measure bytes across both forks.</sub>

## 🛠️ Selected work

### [GlassDock](https://github.com/pritam-2114/GlassDock) · C# / WPF / Win32

I adapted OpenDock to improve dock magnification, tray menus and window transitions. When the media player briefly grew square corners, I added a test that checks the pixels outside the curve during expansion and reversal.

[Dock motion](https://github.com/pritam-2114/GlassDock/blob/desktop/src/DockMotion.cs) · [Reflection rendering](https://github.com/pritam-2114/GlassDock/blob/desktop/src/GlassRim.cs) · [Corner regression test](https://github.com/pritam-2114/GlassDock/blob/desktop/CheckIsland.cs)

### [iPhone Connect](https://github.com/pritam-2114/iPhone-Connect) · C# / Windows Forms / Python

A fork of iPhone Control for Windows. I added two-way text sync, drag-and-drop transfers and input recovery when the mirror reopens. The rotation tests use simulated touches and video frames, so I can check portrait and both landscape orientations without a connected phone.

[Mirror layout](https://github.com/pritam-2114/iPhone-Connect/blob/connect/app/MirrorLayout.cs) · [Clipboard sync](https://github.com/pritam-2114/iPhone-Connect/blob/connect/touch/clipsync.py) · [Rotation tests](https://github.com/pritam-2114/iPhone-Connect/blob/connect/touch/tests/test_rotation.py)
