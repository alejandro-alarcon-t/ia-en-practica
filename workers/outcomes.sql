CREATE TABLE IF NOT EXISTS outcomes(
 day TEXT NOT NULL, version TEXT NOT NULL,
 language TEXT NOT NULL CHECK(language IN ('en','es','zh')),
 outcome TEXT NOT NULL CHECK(outcome IN ('better','same','worse')),
 votes INTEGER NOT NULL CHECK(votes>0),
 PRIMARY KEY(day,version,language,outcome)
);
