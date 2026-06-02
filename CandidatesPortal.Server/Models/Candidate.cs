using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CandidatesPortal.Server.Models
{
    public class Candidate
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        public DateTime BirthDate { get; set; }

        [Required]
        public int ExperienceYears { get; set; }

        [Required]
        [Column(TypeName = "decimal(9,0)")]
        public decimal DesiredSalary { get; set; }

        public string? Email { get; set; }
    }
}
