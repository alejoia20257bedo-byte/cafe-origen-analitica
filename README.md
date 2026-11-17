# Café Origen — Sales Analytics Engine (v0.1)

A modular Node.js command-line analytics engine built to process, audit, and summarize sales transactions for **Café Origen**. This release delivers an executive console report, automated parity tests comparing iterative loops against declarative array methods, and explicit edge-case handling for incomplete or unnormalized raw data.

---

## Business Questions Answered

Running the analytics engine answers five core operational questions for management:

1. **General Performance:** What is the total gross revenue (`$ 985.000`), total physical units dispatched (`21` units), single highest-value transaction, and average spend per valid order (`$ 89.545`)?
2. **Geographic Distribution:** How much revenue was generated in each city (`Medellín`, `Bogotá`, `Cali`, and `Pereira`) after normalizing inconsistent casing and trailing spaces?
3. **Product Volume:** How many units were sold for each individual coffee origin and brewing accessory?
4. **Revenue Leaders:** Which are the top 3 highest-grossing products ranked in descending order without mutating the underlying dataset?
5. **Daily Activity:** How did sales perform on a specific date (`YYYY-MM-DD`), including graceful handling for dates with zero recorded transactions?

---

## Project Structure

```text
cafe-origen-analitica/
├── src/
│   ├── data.js          # Raw sales dataset preserving original edge cases
│   ├── analytics.js     # Pure analytical functions (loops, array methods, groupings, rankings)
│   ├── explore.js       # Initial data inspection and edge-case boundary tests
│   ├── verify.js        # Parity test suite comparing loop vs. array-method implementations
│   └── report.js        # Executive console report formatted in Colombian Pesos (COP)
├── bitacora.md          # Data dictionary, edge-case decisions, pseudocode, trace tables & debugging log
└── README.md            # Project overview and execution guide