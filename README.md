![Pritam — Windows desktop tools and device integration](assets/workbench.svg)

I build Windows tools in **C# and Python**. I like the small interaction problems that show up in everyday use, like keeping a click on target when a phone rotates or making a window animation reverse cleanly halfway through.

## Selected work

### [GlassDock](https://github.com/pritam-2114/GlassDock) · C# / WPF / Win32

A desktop shell based on OpenDock. I worked on dock magnification, tray menus, window transitions and live glass edges. One of my favorite fixes came from a few pixels sticking out of the media player during expansion. I wrote a test that checks the corners while the panel is moving.

[Dock motion](https://github.com/pritam-2114/GlassDock/blob/desktop/src/DockMotion.cs) · [Reflection rendering](https://github.com/pritam-2114/GlassDock/blob/desktop/src/GlassRim.cs) · [Corner regression test](https://github.com/pritam-2114/GlassDock/blob/desktop/CheckIsland.cs)

### [iPhone Connect](https://github.com/pritam-2114/iPhone-Connect) · C# / Windows Forms / Python

A fork of iPhone Control for Windows. I added two-way text sync, drag-and-drop transfers and input recovery when the mirror reopens. The rotation tests use simulated touches and video frames, so I can check portrait and both landscape orientations without a connected phone.

[Mirror layout](https://github.com/pritam-2114/iPhone-Connect/blob/connect/app/MirrorLayout.cs) · [Clipboard sync](https://github.com/pritam-2114/iPhone-Connect/blob/connect/touch/clipsync.py) · [Rotation tests](https://github.com/pritam-2114/iPhone-Connect/blob/connect/touch/tests/test_rotation.py)
