const pool = require("./db");

const TABLES_SQL = `
CREATE TABLE IF NOT EXISTS CUSTOMER (
    CUS_IDNUMBER VARCHAR(6) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(CUS_IDNUMBER, '^C[0-9]{5}$', 'c') AND CUS_IDNUMBER <> 'C00000'),
    CUS_NAME VARCHAR(50) NOT NULL,
    CUS_EMAIL VARCHAR(254) NOT NULL UNIQUE
        CHECK (CUS_EMAIL REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\\\.[A-Za-z]{2,}$'),
    CUS_PASSWORD VARCHAR(255) NOT NULL,
    CUS_PHONENUMBER CHAR(11)
        CHECK (CUS_PHONENUMBER IS NULL OR CUS_PHONENUMBER REGEXP '^09[0-9]{9}$')
);

CREATE TABLE IF NOT EXISTS ADMIN (
    ADMIN_IDNUMBER VARCHAR(6) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(ADMIN_IDNUMBER, '^A[0-9]{5}$', 'c') AND ADMIN_IDNUMBER <> 'A00000'),
    ADMIN_USERNAME VARCHAR(50) NOT NULL UNIQUE,
    ADMIN_PASSWORD VARCHAR(255) NOT NULL,
    ADMIN_NAME VARCHAR(50),
    ADMIN_STATUS ENUM('Active', 'Inactive') NOT NULL
);

CREATE TABLE IF NOT EXISTS MOVIE (
    MOV_IDNUMBER VARCHAR(6) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(MOV_IDNUMBER, '^M[0-9]{5}$', 'c') AND MOV_IDNUMBER <> 'M00000'),
    MOV_TITLE VARCHAR(100) NOT NULL,
    MOV_DESCRIPTION TEXT,
    MOV_GENRE VARCHAR(30) NOT NULL,
    MOV_DURATION INT NOT NULL CHECK (MOV_DURATION BETWEEN 1 AND 999),
    MOV_RATING ENUM('G', 'PG', 'SPG', 'R-13', 'R-16', 'R-18') NOT NULL,
    MOV_STATUS ENUM('Now Showing', 'Coming Soon', 'Ended') NOT NULL
);

CREATE TABLE IF NOT EXISTS CINEMA (
    CIN_IDNUMBER VARCHAR(7) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(CIN_IDNUMBER, '^CI[0-9]{5}$', 'c') AND CIN_IDNUMBER <> 'CI00000'),
    CIN_NAME VARCHAR(50) NOT NULL,
    CIN_LOCATION VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS EXPERIENCE_TYPE (
    EXP_IDNUMBER VARCHAR(6) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(EXP_IDNUMBER, '^E[0-9]{5}$', 'c') AND EXP_IDNUMBER <> 'E00000'),
    EXP_NAME VARCHAR(20) NOT NULL,
    EXP_PRICE DECIMAL(6,2) NOT NULL CHECK (EXP_PRICE BETWEEN 0.01 AND 9999.99)
);

CREATE TABLE IF NOT EXISTS CINEMA_NUMBER (
    CNUM_IDNUMBER VARCHAR(7) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(CNUM_IDNUMBER, '^CN[0-9]{5}$', 'c') AND CNUM_IDNUMBER <> 'CN00000'),
    CIN_IDNUMBER VARCHAR(7) NOT NULL,
    EXP_IDNUMBER VARCHAR(6) NOT NULL,
    CNUM_NAME VARCHAR(30) NOT NULL,
    FOREIGN KEY (CIN_IDNUMBER) REFERENCES CINEMA (CIN_IDNUMBER),
    FOREIGN KEY (EXP_IDNUMBER) REFERENCES EXPERIENCE_TYPE (EXP_IDNUMBER)
);

CREATE TABLE IF NOT EXISTS SEAT (
    SEAT_IDNUMBER VARCHAR(6) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(SEAT_IDNUMBER, '^S[0-9]{5}$', 'c') AND SEAT_IDNUMBER <> 'S00000'),
    CNUM_IDNUMBER VARCHAR(7) NOT NULL,
    SEAT_NUMBER VARCHAR(3) NOT NULL
        CHECK (REGEXP_LIKE(SEAT_NUMBER, '^[A-F](0?[1-9]|10)$', 'c')),
    UNIQUE (CNUM_IDNUMBER, SEAT_NUMBER),
    FOREIGN KEY (CNUM_IDNUMBER) REFERENCES CINEMA_NUMBER (CNUM_IDNUMBER)
);

CREATE TABLE IF NOT EXISTS SCREENING (
    SCR_IDNUMBER VARCHAR(7) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(SCR_IDNUMBER, '^SC[0-9]{5}$', 'c') AND SCR_IDNUMBER <> 'SC00000'),
    MOV_IDNUMBER VARCHAR(6) NOT NULL,
    CNUM_IDNUMBER VARCHAR(7) NOT NULL,
    ADMIN_IDNUMBER VARCHAR(6) NOT NULL,
    SCR_DATE DATE NOT NULL,
    SCR_STARTTIME TIME NOT NULL,
    UNIQUE (CNUM_IDNUMBER, SCR_DATE, SCR_STARTTIME),
    FOREIGN KEY (MOV_IDNUMBER) REFERENCES MOVIE (MOV_IDNUMBER),
    FOREIGN KEY (CNUM_IDNUMBER) REFERENCES CINEMA_NUMBER (CNUM_IDNUMBER),
    FOREIGN KEY (ADMIN_IDNUMBER) REFERENCES ADMIN (ADMIN_IDNUMBER)
);

CREATE TABLE IF NOT EXISTS RESERVATION (
    RES_IDNUMBER VARCHAR(6) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(RES_IDNUMBER, '^R[0-9]{5}$', 'c') AND RES_IDNUMBER <> 'R00000'),
    CUS_IDNUMBER VARCHAR(6) NOT NULL,
    SCR_IDNUMBER VARCHAR(7) NOT NULL,
    RES_STATUS ENUM('Pending', 'Confirmed', 'Expired') NOT NULL,
    RES_DATETIME DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    RES_EXPIRESAT DATETIME,
    RES_REFCODE VARCHAR(9) UNIQUE,
    KEY IDX_RES_SCR_STATUS_EXP (SCR_IDNUMBER, RES_STATUS, RES_EXPIRESAT),
    KEY IDX_RES_STATUS_EXP (RES_STATUS, RES_EXPIRESAT),
    FOREIGN KEY (CUS_IDNUMBER) REFERENCES CUSTOMER (CUS_IDNUMBER),
    FOREIGN KEY (SCR_IDNUMBER) REFERENCES SCREENING (SCR_IDNUMBER),
    CHECK (RES_STATUS <> 'Pending' OR RES_EXPIRESAT IS NOT NULL),
    CHECK (RES_STATUS <> 'Pending' OR RES_EXPIRESAT > RES_DATETIME),
    CHECK (
        (RES_STATUS = 'Confirmed' AND RES_REFCODE IS NOT NULL
            AND REGEXP_LIKE(RES_REFCODE, '^TIX-[0-9]{5}$', 'c'))
        OR (RES_STATUS IN ('Pending', 'Expired') AND RES_REFCODE IS NULL)
    )
);

CREATE TABLE IF NOT EXISTS RESERVATION_SEAT (
    RSEAT_IDNUMBER VARCHAR(7) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(RSEAT_IDNUMBER, '^RS[0-9]{5}$', 'c') AND RSEAT_IDNUMBER <> 'RS00000'),
    RES_IDNUMBER VARCHAR(6) NOT NULL,
    SEAT_IDNUMBER VARCHAR(6) NOT NULL,
    RSEAT_PRICE DECIMAL(8,2) NOT NULL CHECK (RSEAT_PRICE BETWEEN 0.01 AND 999999.99),
    UNIQUE (RES_IDNUMBER, SEAT_IDNUMBER),
    FOREIGN KEY (RES_IDNUMBER) REFERENCES RESERVATION (RES_IDNUMBER),
    FOREIGN KEY (SEAT_IDNUMBER) REFERENCES SEAT (SEAT_IDNUMBER)
);

CREATE TABLE IF NOT EXISTS PAYMENT (
    PAY_IDNUMBER VARCHAR(6) NOT NULL PRIMARY KEY
        CHECK (REGEXP_LIKE(PAY_IDNUMBER, '^P[0-9]{5}$', 'c') AND PAY_IDNUMBER <> 'P00000'),
    RES_IDNUMBER VARCHAR(6) NOT NULL,
    PAY_DATETIME DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PAY_METHOD ENUM('Credit/Debit Card', 'GCash', 'Maya', 'GrabPay') NOT NULL,
    PAY_AMOUNT DECIMAL(8,2) NOT NULL CHECK (PAY_AMOUNT BETWEEN 0.01 AND 999999.99),
    PAY_STATUS ENUM('Paid', 'Failed') NOT NULL,
    KEY IDX_PAY_RES_STATUS (RES_IDNUMBER, PAY_STATUS),
    UNIQUE KEY UQ_PAY_ONE_PAID ((IF(PAY_STATUS = 'Paid', RES_IDNUMBER, NULL))),
    FOREIGN KEY (RES_IDNUMBER) REFERENCES RESERVATION (RES_IDNUMBER)
);
`;

const CATALOG_SEED_SQL = `
INSERT IGNORE INTO ADMIN VALUES
('A00001', 'admin_one', '2y10$SamplePasswordForAdminOne000001', 'Ronina Tayuan', 'Active'),
('A00002', 'admin_two', '2y10$SamplePasswordForAdminTwo000002', 'Francis Alarcon', 'Inactive');

INSERT IGNORE INTO MOVIE VALUES
('M00001', 'Toy Story 5', 'Woody, Buzz, Jessie and the rest of the gang''s jobs are challenged...', 'Animation', 102, 'PG', 'Now Showing'),
('M00002', '2 Valid IDs', 'Sylvia, a poor farmer, needs two valid IDs to claim money...', 'Drama', 93, 'PG', 'Now Showing'),
('M00003', 'Moana', 'A brave teenager named Moana leaves her island for the first time...', 'Animation', 155, 'PG', 'Coming Soon'),
('M00004', 'Spiderman 2', NULL, 'Action', 175, 'R-16', 'Ended'),
('M00005', 'The Odyssey', 'When the Trojan War finally ends, Odysseus embarks on a perilous voyage home to Ithaca...', 'Action', 173, 'PG', 'Now Showing'),
('M00006', 'Wicked: For Good', 'When their paths diverge in the Land of Oz, Elphaba and Glinda face the ultimate test of their friendship...', 'Fantasy/Adventure', 138, 'PG', 'Coming Soon'),
('M00007', 'Spider-Man: Brand New Day', 'When a world that has forgotten Peter Parker pushes him into an uncontrollable transformation...', 'Action/Adventure', 175, 'PG', 'Coming Soon');

INSERT IGNORE INTO CINEMA VALUES
('CI00001', 'Glorietta 4', 'Ayala Center, Makati City'),
('CI00002', 'SM Mall of Asia', 'Pasay City'),
('CI00003', 'Robinsons Galleria', 'Ortigas Avenue, Quezon City'),
('CI00004', 'Newport Mall', 'Newport Blvd, Pasay City'),
('CI00005', 'Uptown Mall', '9th Ave, Taguig City'),
('CI00006', 'SM City North EDSA', 'North Avenue, Quezon City');

INSERT IGNORE INTO EXPERIENCE_TYPE VALUES
('E00001', 'Regular', 350.00),
('E00002', 'IMAX', 500.00),
('E00003', 'ScreenX', 450.00),
('E00004', 'Director''s Club', 600.00);

INSERT IGNORE INTO CINEMA_NUMBER VALUES
('CN00001', 'CI00001', 'E00001', 'Cinema 1'),
('CN00002', 'CI00001', 'E00002', 'Cinema 2'),
('CN00003', 'CI00002', 'E00003', 'Cinema 1');

INSERT IGNORE INTO SCREENING VALUES
('SC00001', 'M00001', 'CN00001', 'A00001', '2026-12-05', '14:00:00'),
('SC00002', 'M00002', 'CN00001', 'A00001', '2026-12-05', '16:30:00'),
('SC00003', 'M00005', 'CN00002', 'A00001', '2026-12-05', '19:00:00');
`;

const VIEW_SQL = `
CREATE OR REPLACE VIEW VW_SCREENING_SCHEDULE AS
SELECT
    sc.SCR_IDNUMBER,
    m.MOV_TITLE,
    m.MOV_RATING,
    m.MOV_STATUS,
    CONCAT(c.CIN_NAME, ' - ', cn.CNUM_NAME) AS CINEMA_ROOM,
    et.EXP_NAME AS EXPERIENCE,
    et.EXP_PRICE AS TICKET_PRICE,
    sc.SCR_DATE,
    sc.SCR_STARTTIME
FROM SCREENING AS sc
INNER JOIN MOVIE AS m ON sc.MOV_IDNUMBER = m.MOV_IDNUMBER
INNER JOIN CINEMA_NUMBER AS cn ON sc.CNUM_IDNUMBER = cn.CNUM_IDNUMBER
INNER JOIN CINEMA AS c ON cn.CIN_IDNUMBER = c.CIN_IDNUMBER
INNER JOIN EXPERIENCE_TYPE AS et ON cn.EXP_IDNUMBER = et.EXP_IDNUMBER
WHERE m.MOV_STATUS IN ('Now Showing', 'Coming Soon');
`;

async function seedFullSeats(conn) {
  const rooms = ["CN00001", "CN00002", "CN00003"];
  const rows = ["A", "B", "C", "D", "E", "F"];
  const [existing] = await conn.query(
    "SELECT SEAT_IDNUMBER, CNUM_IDNUMBER, SEAT_NUMBER FROM SEAT",
  );
  const existingKeys = new Set(
    existing.map((s) => `${s.CNUM_IDNUMBER}:${s.SEAT_NUMBER}`),
  );
  let nextNum =
    existing.reduce((max, s) => {
      const n = parseInt(s.SEAT_IDNUMBER.slice(1), 10);
      return n > max ? n : max;
    }, 0) + 1;

  const toInsert = [];
  for (const room of rooms) {
    for (const r of rows) {
      for (let c = 1; c <= 10; c++) {
        const label = `${r}${String(c).padStart(2, "0")}`;
        if (!existingKeys.has(`${room}:${label}`)) {
          const id = `S${String(nextNum++).padStart(5, "0")}`;
          toInsert.push([id, room, label]);
        }
      }
    }
  }
  if (toInsert.length > 0) {
    await conn.query(
      "INSERT IGNORE INTO SEAT (SEAT_IDNUMBER, CNUM_IDNUMBER, SEAT_NUMBER) VALUES ?",
      [toInsert],
    );
    console.log(`Seeded ${toInsert.length} additional seats.`);
  }
}

async function main() {
  const conn = await pool.getConnection();
  try {
    console.log("Creating tables...");
    await conn.query(TABLES_SQL);
    console.log("Seeding catalog data...");
    await conn.query(CATALOG_SEED_SQL);
    await seedFullSeats(conn);
    console.log("Creating view...");
    await conn.query(VIEW_SQL);
    console.log("Database setup complete!");
  } finally {
    conn.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});
