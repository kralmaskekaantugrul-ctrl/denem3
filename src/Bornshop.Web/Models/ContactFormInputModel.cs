using System.ComponentModel.DataAnnotations;

namespace Bornshop.Web.Models;

public sealed class ContactFormInputModel
{
    [Required(ErrorMessage = "Ad soyad alani zorunludur.")]
    [StringLength(100, ErrorMessage = "Ad soyad en fazla 100 karakter olabilir.")]
    public string FullName { get; set; } = string.Empty;

    [Required(ErrorMessage = "E-posta alani zorunludur.")]
    [EmailAddress(ErrorMessage = "Gecerli bir e-posta giriniz.")]
    public string Email { get; set; } = string.Empty;

    [StringLength(40, ErrorMessage = "Telefon en fazla 40 karakter olabilir.")]
    public string Phone { get; set; } = string.Empty;

    [Required(ErrorMessage = "Ulke alani zorunludur.")]
    [StringLength(80, ErrorMessage = "Ulke en fazla 80 karakter olabilir.")]
    public string Country { get; set; } = string.Empty;

    [Required(ErrorMessage = "Konu alani zorunludur.")]
    [StringLength(120, ErrorMessage = "Konu en fazla 120 karakter olabilir.")]
    public string Subject { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mesaj alani zorunludur.")]
    [StringLength(2000, MinimumLength = 20, ErrorMessage = "Mesaj 20 ile 2000 karakter arasinda olmalidir.")]
    public string Message { get; set; } = string.Empty;
}
