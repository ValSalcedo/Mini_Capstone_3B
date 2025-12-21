<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderDelivered extends Notification
{
    use Queueable;

    public $sale;

    /**
     * Create a new notification instance.
     * We pass the 'Sale' object here so we can access Order ID, Courier Name, etc.
     */
    public function __construct($sale)
    {
        $this->sale = $sale;
    }

    /**
     * Get the notification's delivery channels.
     * We use 'database' to store the alert in your system.
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     * This is the actual data saved in your 'notifications' table.
     */
    public function toArray(object $notifiable): array
    {
        $courierName = $this->sale->courier 
            ? $this->sale->courier->fname . ' ' . $this->sale->courier->lname 
            : 'Unassigned';

        $customerName = $this->sale->customer 
            ? $this->sale->customer->name 
            : 'Walk-in';

        return [
            'sale_id'       => $this->sale->id,
            'courier_name'  => $courierName,
            'customer_name' => $customerName,
            'amount'        => $this->sale->subtotal, 
            'message'       => "Order #{$this->sale->id} delivered by {$courierName}",
            'type'          => 'delivery_completed',
            'time'          => now()
        ];
    }
}