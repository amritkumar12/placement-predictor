# Signal — Placement Prediction

A small, dependency-free local website for the placement model in `model.pkl`.

## Run

```bash
node server.js
```

Then open [http://localhost:8000](http://localhost:8000).

## Model wiring

The source model is a scikit-learn `LogisticRegression` trained on `placement.csv` with two standardized features: `cgpa` and `iq`. This environment does not have scikit-learn installed, so `server.js` uses the exact learned coefficients, training means, and population scales recovered from `model.pkl` and evaluates the same logistic function. The UI accepts the dataset's observed ranges and returns the binary prediction plus probability.
