# Printable Workbooks technical audit

All 32 previous lessons, their geometry, the interactive canvas, notebook keys and storage format remain in use. Workbooks derive their exercise and solution figures from the same locked study and variation. The figure renderer uses the corresponding existing task, observe and solution modes. Axes and construction lines keep their existing geometric meaning. A printable memory reference sits on a separate card, so the reader can set it aside.

The selection catalog enumerates existing Academy variants. Invalid quantities and out-of-catalog variations are rejected. Every selected slot has a unique lesson and variant key. The Academy sequence controls progression. The app does not assign difficulty bands.

The browser and standalone PDF use the same numbered SVG pages. The browser sets named page sizes for A4 and US Letter. The standalone renderer reads the generated SVG primitives and writes vector drawing operators through ReportLab. It handles actual path, circle, ellipse, polygon and text geometry, rejects an unsupported path command and clips each figure to its diagram frame. The editorial text stays inside the safe margin. The PDF validates intended page dimensions, selectable text, consecutive page numbers and correspondence between practice and solution numbers. All eight masters use embedded subsets of the installed fonts and contain zero raster images.

Books cover fundamentals (8 exercises, 14 pages), perspective and spatial thinking (8 exercises, 18 pages), everyday objects (8 exercises, 14 pages) and the sampler (3 exercises, 7 pages), each in A4 and US Letter. The prepared editions include construction lines and solutions. The in-app controls can generate different editions from the same definitions.

The eight PDF masters are deliverables outside the public source repository. The browser library provides the same collections as print previews. Native printer behavior can vary by device. Physical printing, Safari/iOS, a real screen reader and native notebook file-picker dialogs still require device validation. The application continues to protect earlier local drawing and progress data.
