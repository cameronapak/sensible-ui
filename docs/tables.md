# Responsive tables

Use the core stylesheet or `@faith-tools/sensible-ui/table`. Choose records when readers need one provider at a time. For comparing columns across rows, keep the native grid.

## Simple records

Below **32rem of container content width** (512px with a 16px root), each provider heads its record, followed by every labeled value in source order. At 32rem and above, readers see the column headings instead. The same markup works without JavaScript and inside a narrow desktop sidebar.

```html
<div
  data-slot="table-container"
  role="region"
  aria-labelledby="providers"
  tabindex="0"
>
  <table data-variant="records" role="table">
    <caption id="providers">
      Bible SDK providers
    </caption>
    <thead role="rowgroup">
      <tr role="row">
        <th role="columnheader" scope="col">Provider</th>
        <th role="columnheader" scope="col">Setup</th>
        <th role="columnheader" scope="col">Default version ID</th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr role="row">
        <th role="rowheader" scope="row">YouVersion</th>
        <td role="cell">
          <span data-slot="table-label" aria-hidden="true">Setup</span>API key
        </td>
        <td role="cell">
          <span data-slot="table-label" aria-hidden="true"
            >Default version ID</span
          ><code>111</code>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

Use one plain header row, then one leading row header and a cell per remaining column in every row. Keep `scope` for native associations and the explicit roles for browsers that drop table semantics when CSS changes display. The real headers stay available to assistive technology. Hide only the repeated visual labels from it. CSS cannot copy a header into a different cell: render both strings from the same localized column definition, including when adding rows or reordering columns. Keep empty cells and use a meaningful placeholder.

Use wrapping text or inline code. Fixed-width widgets and preformatted content may still scroll. Avoid interactive headers, hidden columns and grouped rows. A footer, `colspan`, `rowspan`, nested table or multiple header rows keeps the whole table in grid layout, even with the variant set.

## Matrices and dense tables

Keep the labeled, focusable wrapper and caption. Omit the variant and label spans. Use native `scope` or explicit `id`/`headers` for complex relationships. A hidden edge gets a fade and line in browsers with scroll timelines, or a background shadow where supported. Opaque cells can cover that shadow. Tab to the wrapper and use the arrow keys to scroll.

For short identities in a single leading column, add `data-sticky="row"` to the ordinary table. Start the header row with `th scope="col"` and each body row with `th scope="row"`. Skip pinning when headings span columns, a checkbox comes first, or large controls would obscure data.

## Screen reader check

Test both sides of the breakpoint with a target browser and screen reader. Find the table by caption, use table navigation to move across and down, and confirm that the provider and corresponding column header give context for each value. Listen for duplicate labels, especially on Default version ID. Repeat after inserting a row. Browser role and name checks alone cannot verify speech or table navigation.
