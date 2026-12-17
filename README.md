# Candidates Portal

Candidates Portal is a full-stack web app for managing job candidate profiles and comparing salary expectations and work experience across a candidate pool.

The interface is in Russian. Salary figures are displayed in Russian rubles (RUB).

## Features

- **Candidate directory** — Add, view, and delete profiles. Each profile includes a full name, date of birth, years of experience, desired salary, and an optional email address.
- **Dashboard** — See the candidate count, average and maximum experience, and the minimum, average, and maximum salary expectations.
- **Distributions** — See how many candidates fall into each salary range and experience level.
- **Rankings** — View separate top 10 lists for the highest salary expectations and the most years of experience.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, JavaScript, Vite 8, Axios |
| Backend | C#, ASP.NET Core Web API (.NET 9) |
| Data | Entity Framework Core 9, Microsoft SQL Server |
| Password hashing | Argon2 via Isopoh.Cryptography.Argon2 |

## Run locally

These instructions use PowerShell on Windows, the .NET 9 SDK, Node.js 24 with npm, and a local SQL Server Express instance with Windows authentication.

Use sample data only. The login endpoint verifies passwords, but the candidate and analytics endpoints currently allow requests without authentication.

### 1. Clone the repository

```powershell
git clone https://github.com/VikingServer/CandidatesPortal.git
cd CandidatesPortal
npm ci --prefix candidatesportal.client
```

### 2. Create a local demo database

The current EF Core migrations alter the `Candidates` table before creating it. The included `CandidatesDB.sql` also uses machine-specific file paths. For a fresh demo, create a new, empty database named `CandidatesPortalDemo` in SQL Server Management Studio. Then run the following script once to create the tables, a demo account, and two sample profiles.

<details>
<summary>Show SQL setup script</summary>

```sql
USE CandidatesPortalDemo;
CREATE TABLE dbo.Candidates (
    Id int IDENTITY PRIMARY KEY,
    FullName nvarchar(200) NOT NULL,
    BirthDate datetime2 NOT NULL,
    ExperienceYears int NOT NULL,
    DesiredSalary decimal(9,0) NOT NULL,
    Email nvarchar(max) NULL
);

CREATE TABLE dbo.Users (
    Id int IDENTITY PRIMARY KEY,
    Login nvarchar(max) NOT NULL,
    PasswordHash nvarchar(max) NOT NULL
);

INSERT INTO dbo.Users (Login, PasswordHash)
VALUES (N'demo', N'$argon2id$v=19$m=65536,t=3,p=1$zassh/2kt031SJVPHiWE3w$z9vQwrdS0vkZiF/uL+TQRumpMZXKQ7cTsHjEm0qVGA0');

INSERT INTO dbo.Candidates (FullName, BirthDate, ExperienceYears, DesiredSalary)
VALUES (N'Анна Волкова', '19960412', 6, 140000),
       (N'Иван Орлов', '19901103', 11, 210000);
```

</details>

### 3. Start the API

From the repository root, run the following commands. Adjust the server name if your SQL Server instance uses a different name.

```powershell
$env:ConnectionStrings__DefaultConnection = 'Server=.\SQLEXPRESS;Database=CandidatesPortalDemo;Integrated Security=True;TrustServerCertificate=True'
dotnet run --project CandidatesPortal.Server --launch-profile http
```

Open [the analytics summary](http://localhost:5186/api/analytics/summary) to check the connection. With the two sample profiles, `totalCandidates` should be `2` and `avgSalary` should be `175000`.

### 4. Start the frontend

In a second terminal at the repository root, run

```powershell
npm run dev --prefix candidatesportal.client
```

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173). Sign in with username `demo` and password `demo-local`. Vite forwards requests under `/api` to `http://localhost:5186`.

## API reference

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | Verify a login and password |
| GET | `/api/candidates` | List candidate profiles |
| GET | `/api/candidates/{id}` | Retrieve one profile |
| POST | `/api/candidates` | Create a profile |
| DELETE | `/api/candidates/{id}` | Delete a profile |
| GET | `/api/analytics/summary` | Get totals, averages, ranges, and distributions |
| GET | `/api/analytics/topsalary` | List the 10 highest salary expectations |
| GET | `/api/analytics/topexperience` | List the 10 most experienced candidates |
| GET | `/api/analytics/agestat` | Get individual ages and age statistics |
