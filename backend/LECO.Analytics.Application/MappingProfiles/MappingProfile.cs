using AutoMapper;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Domain.Entities;

namespace LECO.Analytics.Application.MappingProfiles
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<Bill, TransactionDto>()
                .ForMember(dest => dest.BillAmount, opt => opt.MapFrom(src => src.RoBillValue != 0 ? src.RoBillValue : src.MachineBillValue))
                .ForMember(dest => dest.BillDate, opt => opt.MapFrom(src => src.EnteredDate));

            CreateMap<Payment, TransactionDto>()
                .ForMember(dest => dest.PaymentAmount, opt => opt.MapFrom(src => src.TotalAmount))
                .ForMember(dest => dest.PaymentDate, opt => opt.MapFrom(src => src.TransactionDateTime))
                .ForMember(dest => dest.PaymentStatus, opt => opt.MapFrom(src => src.Status));
        }
    }
}
