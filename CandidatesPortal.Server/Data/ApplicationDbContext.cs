using CandidatesPortal.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace CandidatesPortal.Server.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {

        }

        public DbSet<User> Users { get; set; }
        public DbSet<Candidate> Candidates { get; set; }
    }
}
