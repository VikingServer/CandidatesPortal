using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CandidatesPortal.Server.Data;
using CandidatesPortal.Server.Models;

namespace CandidatesPortal.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CandidatesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CandidatesController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Candidate>>> GetCandidates()
        {
            var candidates = await _context.Candidates.ToListAsync();
            
            return Ok(candidates);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Candidate>> GetCandidate(int id)
        {
            var candidate = await _context.Candidates.FindAsync(id);
            
            if (candidate == null)
                return NotFound();
            
            return candidate;
        }

        [HttpPost]
        public async Task<ActionResult<Candidate>> CreateCandidate(Candidate candidate)
        {
            _context.Candidates.Add(candidate);
            await _context.SaveChangesAsync();
            
            return CreatedAtAction(nameof(GetCandidate), new { id = candidate.Id }, candidate);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCandidate(int id)
        {
            var candidate = await _context.Candidates.FindAsync(id);
            
            if (candidate == null)
                return NotFound();
            
            _context.Candidates.Remove(candidate);
            await _context.SaveChangesAsync();
            
            return NoContent();
        }
    }
}