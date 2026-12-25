# Task Specification: Excel Conversion Updates

## Instructions for the coding agent

1. Read the existing code before changing anything. Locate the conversion logic, the column mapping, the mapping templates and how they are stored, and the output worksheets.
2. Implement the tasks in the order below.
3. Preserve all functionality that is not explicitly changed here. Do not remove or alter existing conversion logic unless a task requires it.
4. Do not guess about anything listed under **Open questions**. Ask first. Where a default is proposed, you may use it, but report it in your final summary.

---

## Task 1: Column E (“Track Duration”), optional six-digit conversion

**Goal:** Conversion to six digits happens only on user request.

### Requirements

- [ ] Add a button labeled **“Convert to 6 Digit”**.
- [ ] Never convert duration automatically.
- [ ] Convert only when the user clicks the button.
- [ ] If the button is not clicked, copy the original duration values in their original format.
- [ ] Output exactly six digits in the format `MMMMSS`:
  - `MMMM`: total minutes, including hours converted to minutes
  - `SS`: remaining seconds
- [ ] Preserve leading zeros.
- [ ] Store converted results as **text**.
- [ ] Convert regardless of the cell’s Excel format. Do not use Time or Date-Time formatting as a condition for conversion.

### Acceptance tests

| Input | Expected output |
|---|---|
| `01:56:23` | `011623` |
| `01:30:00` | `009000` |
| `00:05:42` | `000542` |
| `00:12:05` | `001205` |

- [ ] Each input gives the same result whether the cell is stored as text, Time, Date-Time or a number holding an Excel time.
- [ ] Without a button click, Column E is identical to the source.

---

## Task 2: Column D (“Version”), remove user-defined exact phrases

**Goal:** Let the user clear specific values from Column D.

### Requirements

- [ ] Let the user enter one or more words or phrases to remove.
- [ ] Clear the cell only when its **entire content** exactly matches one of them.
- [ ] Keep the value if the word or phrase is only part of a longer value.
- [ ] Do not delete the row.
- [ ] Do not modify any other column.
- [ ] Apply this rule to Column D only.

### Acceptance tests

With the removal phrase `remastered`:

| Column D input | Expected output |
|---|---|
| `remastered` | empty |
| `2016 remastered` | `2016 remastered` |

---

## Task 3: Export and import mapping templates

**Goal:** Let users move mapping templates between browsers.

### Requirements

- [ ] On the template mapping screen, add an **“Export Templates”** button that saves the existing mapping templates to a file.
- [ ] Add an **“Import Templates”** button that loads templates from a previously exported file.

### Acceptance tests

- [ ] Export in one browser, then import in another: all templates and their mappings are restored.
- [ ] An invalid file shows an error and leaves existing templates unchanged.

---

## Task 4: Integration and verification

- [ ] All new options and existing filters work together.
- [ ] Test with records that meet the filtering criteria and records that fail them.
- [ ] Excluded records are transferred to **Sheet 2**.
- [ ] Worksheet names and positions match the specified order.
- [ ] Existing functionality still works.

---

## Open questions

1. **Missing text in Task 1:** the source document has a broken fragment (`s".Requirements:`) just before the requirements. Was a sentence deleted, for example about supported input formats?
2. **Filtering criteria and worksheets:** the source mentions filtering criteria, Sheet 2 and a specified worksheet order, but does not define them. Take them from the existing code. If they are not there, ask.
3. **Exact match:** should it ignore letter case and surrounding spaces? *Proposed default: ignore both.*
4. **Two-part durations:** is `05:42` minutes and seconds? *Proposed default: yes.*
5. **Empty or invalid durations:** what should happen? *Proposed default: keep the original value and report it to the user.*
6. **Fractions of a second:** *Proposed default: round to the nearest second.*
7. **Import conflicts:** if an imported template has the same name as an existing one, should it replace it, be renamed or be skipped? *Proposed default: ask the user.*
