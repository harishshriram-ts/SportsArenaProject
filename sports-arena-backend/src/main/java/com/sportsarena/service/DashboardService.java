
package com.sportsarena.service;

import com.sportsarena.dto.Dtos.DashboardResponse;
import com.sportsarena.entity.BookingStatus;
import com.sportsarena.repository.ArenaRepository;
import com.sportsarena.repository.BookingRepository;
import com.sportsarena.repository.UserRepository;

import org.springframework.stereotype.Service;
import java.math.BigDecimal;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final ArenaRepository arenaRepository;
    private final BookingRepository bookingRepository;

    public DashboardService(
            UserRepository userRepository,
            ArenaRepository arenaRepository,
            BookingRepository bookingRepository) {

        this.userRepository = userRepository;
        this.arenaRepository = arenaRepository;
        this.bookingRepository = bookingRepository;
    }

    public DashboardResponse getDashboard() {

        long totalUsers = userRepository.count();
        long totalArenas = arenaRepository.count();
        long totalBookings = bookingRepository.count();

        long pendingBookings =
                bookingRepository.countByStatus(BookingStatus.PENDING);

        long confirmedBookings =
                bookingRepository.countByStatus(BookingStatus.CONFIRMED);

        long cancelledBookings =
                bookingRepository.countByStatus(BookingStatus.CANCELLED);

        BigDecimal totalRevenue = bookingRepository.totalRevenue();

        return new DashboardResponse(
                totalUsers,
                totalArenas,
                totalBookings,
                pendingBookings,
                confirmedBookings,
                cancelledBookings,
                totalRevenue
        );
    }
}
