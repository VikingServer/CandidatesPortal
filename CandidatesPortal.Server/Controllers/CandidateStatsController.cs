using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CandidatesPortal.Server.Data;

namespace CandidatesPortal.Server.Controllers
{
    [ApiController]
    [Route("api/analytics")]
    public class CandidateStatsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CandidateStatsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public async Task<ActionResult<object>> GetSummary()
        {
            var candidates = await _context.Candidates.ToListAsync();

            if (candidates.Count == 0)
            {
                return Ok(new
                {
                    totalCandidates = 0,
                    avgSalary = 0,
                    maxSalary = 0,
                    minSalary = 0,
                    avgExperience = 0,
                    maxExperience = 0,
                    minExperience = 0,
                    salaryDistribution = new object[] { },
                    experienceDistribution = new object[] { }
                });
            }

            var salaries = candidates.Select(c => c.DesiredSalary);
            var experiences = candidates.Select(c => c.ExperienceYears);

            var summary = new
            {
                totalCandidates = candidates.Count,
                avgSalary = Math.Round(salaries.Average(), 0),
                maxSalary = salaries.Max(),
                minSalary = salaries.Min(),
                avgExperience = Math.Round(experiences.Average(), 1),
                maxExperience = experiences.Max(),
                minExperience = experiences.Min(),

                salaryDistribution = new[]
                {
                    new { range = "0 - 50 000 ₽", count = candidates.Count(c => c.DesiredSalary < 50000) },
                    new { range = "50 000 - 100 000 ₽", count = candidates.Count(c => c.DesiredSalary >= 50000 && c.DesiredSalary < 100000) },
                    new { range = "100 000 - 150 000 ₽", count = candidates.Count(c => c.DesiredSalary >= 100000 && c.DesiredSalary < 150000) },
                    new { range = "150 000 - 200 000 ₽", count = candidates.Count(c => c.DesiredSalary >= 150000 && c.DesiredSalary < 200000) },
                    new { range = "200 000+ ₽", count = candidates.Count(c => c.DesiredSalary >= 200000) }
                },

                experienceDistribution = new[]
                {
                    new { range = "Младший (0-3 лет)", count = candidates.Count(c => c.ExperienceYears < 3) },
                    new { range = "Средний (3-7 лет)", count = candidates.Count(c => c.ExperienceYears >= 3 && c.ExperienceYears < 7) },
                    new { range = "Старший (7-12 лет)", count = candidates.Count(c => c.ExperienceYears >= 7 && c.ExperienceYears < 12) },
                    new { range = "Эксперт (12+ лет)", count = candidates.Count(c => c.ExperienceYears >= 12) }
                }
            };

            return Ok(summary);
        }

        [HttpGet("topsalary")]
        public async Task<ActionResult<object>> GetTopBySalary()
        {
            var topCandidates = await _context.Candidates
                                        .OrderByDescending(c => c.DesiredSalary)
                                        .Take(10)
                                        .Select(c => new
                                        {
                                            c.Id,
                                            c.FullName,
                                            c.DesiredSalary,
                                            c.ExperienceYears
                                        })
                                        .ToListAsync();

            return Ok(topCandidates);
        }

        [HttpGet("topexperience")]
        public async Task<ActionResult<object>> GetTopByExperience()
        {
            var topCandidates = await _context.Candidates
                                        .OrderByDescending(c => c.ExperienceYears)
                                        .Take(10)
                                        .Select(c => new
                                        {
                                            c.Id,
                                            c.FullName,
                                            c.DesiredSalary,
                                            c.ExperienceYears
                                        })
                                        .ToListAsync();

            return Ok(topCandidates);
        }

        [HttpGet("agestat")]
        public async Task<ActionResult<object>> GetAgeStat()
        {
            var candidates = await _context.Candidates.ToListAsync();

            var ageStat = candidates.Select(c =>
            {
                var today = DateTime.Today;
                var age = today.Year - c.BirthDate.Year;
                if (c.BirthDate.Date > today.AddYears(-age))
                    age--;
                
                return new { c.FullName, Age = age, c.ExperienceYears, c.DesiredSalary };
            })
            .OrderByDescending(c => c.Age)
            .ToList();

            return Ok(new
            {
                averageAge = Math.Round(ageStat.Average(c => c.Age), 1),
                youngestAge = ageStat.Min(c => c.Age),
                oldestAge = ageStat.Max(c => c.Age),
                candidates = ageStat
            });
        }
    }
}