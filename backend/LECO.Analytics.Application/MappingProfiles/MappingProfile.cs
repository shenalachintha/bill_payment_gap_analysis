using AutoMapper;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Domain.Entities;

namespace LECO.Analytics.Application.MappingProfiles
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // AutoMapper mappings between Domain Entities and Application DTOs
            CreateMap<Bill, TransactionDto>()
                .ForMember(dest => dest.BillAmount, opt => opt.MapFrom(src => src.RoBillValue != 0 ? src.RoBillValue : src.MachineBillValue))
                .ForMember(dest => dest.BillEnteredDate, opt => opt.MapFrom(src => src.EnteredDate));

            CreateMap<Payment, TransactionDto>()
                .ForMember(dest => dest.PaidAmount, opt => opt.MapFrom(src => src.TotalAmount))
                .ForMember(dest => dest.PaymentTransactionDateTime, opt => opt.MapFrom(src => src.TransactionDateTime))
                .ForMember(dest => dest.PaymentStatus, opt => opt.MapFrom(src => src.Status));
        }
    }
}
